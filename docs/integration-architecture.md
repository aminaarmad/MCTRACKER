# Integration Architecture

`cheesomlette` acts as the single backend-for-frontend (BFF) aggregator for `MicroClub-USTHB`, sitting between the frontend application and four upstream services: **MCID**, **DevLeaderboard**, **HR-Events**, and **mc-status**.

```
Frontend ──▶ cheesomlette (Fastify + SQLite)
                ├──▶ MCID            (SSO, members, roles, permissions)
                ├──▶ DevLeaderboard  (GitHub org contributions & rankings)
                ├──▶ HR-Events       (Events, participants, staff, teams)   [S2S auth gap]
                └──▶ mc-status       (Service uptime & probes)              [JSON API gap]
```

## Core Responsibilities

1. **Login & Sessions**: Orchestrates the MCID SSO OAuth flow and issues local session cookies signed with `SESSION_SECRET`.
2. **Role & Permission Fetching**: Resolves member profiles, Discord roles, and permissions via MCID project-scoped API calls.
3. **Org Repo & Project Tracking**: Fetches GitHub contribution leaderboards, event/staff rosters, and infrastructure health for unified frontend consumption.

---

## Upstream Services

### MCID

- **Repo**: `MicroClub-USTHB/MCID` (NestJS + Drizzle/PostgreSQL + Redis + Discord.js, global `/api` prefix)
- **Auth**:
  - **Service-to-Service**: Project API key in `prefix.secret` format sent via `X-API-Key` (or `Authorization: Bearer <key>`). Scoped per `(projectId, serverId)` (e.g. `read_members`, `check_permissions`).
  - **User SSO Flow**:
    1. Redirect browser to `GET /api/auth/sso/authorize?client_id=<MCID_CLIENT_ID>&redirect_uri=<MCID_REDIRECT_URI>&server_id=<MCID_SERVER_ID>&state=<state>` (supports `prompt=none` for silent check).
    2. MCID redirects back with `?code=<one-time-code>&state=...` (120s TTL).
    3. `cheesomlette` exchanges the code server-side via `POST /api/auth/token` (with `X-API-Key`) for a session token.
    4. `cheesomlette` validates/introspects tokens and fetches live roles via `POST /api/auth/validate` (with `X-API-Key`).
- **Key Endpoints**:
  - `GET /api/auth/sso/authorize` — Start SSO login
  - `POST /api/auth/token` — Exchange one-time code for session token
  - `POST /api/auth/validate` — Validate token and return member + live roles
  - `GET /api/servers/:serverId/members` — Search/list server members (`read_members`)
  - `GET /api/servers/:serverId/members/:discordId/permissions` — Effective member permissions & sources (`read_members`)
  - `POST /api/permissions/check` — Check a single permission for `{ serverId, discordId, permission }` (`check_permissions`)
- **Required Env Vars**:
  - `MCID_API_URL` (e.g. `http://localhost:3000/api`)
  - `MCID_CLIENT_ID` (registered Project ID)
  - `MCID_API_KEY` (`prefix.secret` project key)
  - `MCID_SERVER_ID` (target Discord guild snowflake)
  - `MCID_REDIRECT_URI` (e.g. `http://localhost:4000/api/auth/callback`)

### DevLeaderboard

- **Repo**: `MicroClub-USTHB/DevLeaderboard` (Express 5 + Mongoose/MongoDB, proxied under `/api/*` in prod)
- **Auth**: Public read endpoints (no inbound API auth required). `POST /leaderboard/:org/refresh` is IP rate-limited (default 10 requests / 15m per IP).
- **Key Endpoints**:
  - `GET /health` — Health check (`{ status: "ok" }`)
  - `GET /leaderboard/:org` — Paginated/filtered contributor leaderboard (`period=month|all|custom`, `limit`, `offset`, `scope=global|dev`, `q`, `from`, `to`). Supports `ETag`/`304`; returns `202` while building a snapshot, or `503` if `scope=dev` is requested without MCID configured.
  - `GET /leaderboard/:org/meta` — Org metadata, score weights (`Commit`, `PullRequest`, `Review`, `Issue`), and available snapshots
  - `POST /leaderboard/:org/refresh` — Trigger snapshot refresh (`period`, `from`, `to`, `force=0|1`)
- **Required Env Vars**:
  - `DEVLB_API_URL` (e.g. `https://leaderboard.164-68-103-224.sslip.io/api`)
  - `DEVLB_ORG` (default `MicroClub-USTHB`)

### HR-Events

- **Repo**: `MicroClub-USTHB/HR-Events` (NestJS 12 + Drizzle/PostgreSQL, `/v1` URI versioning; prod `/api/v1/...`)
- **Key Endpoints** (`/v1/staff/*`):
  - **Events**: `GET /v1/staff/event/list`, `GET /v1/staff/event/get/:id`, `POST /v1/staff/event/create`, `PUT /v1/staff/event/update/:id`, `POST /v1/staff/event/archive/:id`
  - **Participants / Persons**: `GET /v1/staff/person/list`, `GET /v1/staff/person/summary`, `GET /v1/staff/person/get/:eventPersonId`, `GET /v1/staff/person-type/list`, `GET /v1/staff/person-type/get/:id`
  - **Staff**: `GET /v1/staff/staff/list`, `GET /v1/staff/staff/get/:id`, `POST /v1/staff/staff/create`, `PUT /v1/staff/staff/update/:id`, `POST /v1/staff/staff/archive/:id`
  - **Teams**: `GET /v1/staff/team/list`, `GET /v1/staff/team/get/:id`, `POST /v1/staff/team/create`, `PUT /v1/staff/team/update/:id`, `POST /v1/staff/team/archive/:id`, `GET /v1/staff/team/comment/list/:id`
- **Known Gap — S2S Auth Gap**:
  - HR-Events currently has **no service-to-service API key or bearer auth**. Every `/v1/staff/*` route is protected by `AppAuthGuard` (requires an HMAC-SHA256 signed `hr_session` cookie containing `discordId`) and `AppPermissionGuard` (checks MCID permissions such as `events.create`, `events.review`, `events.responses.read`).
  - **Required remediation**: Add an API-key / service-account guard in HR-Events for `cheesomlette` (using `HR_EVENTS_API_KEY`) before `cheesomlette` can fetch `/v1/staff/*` data server-to-server without impersonating user cookies.
- **Env Vars**:
  - `HR_EVENTS_API_URL` (e.g. `https://hr.164-68-103-224.sslip.io/api`)
  - `HR_EVENTS_API_KEY` (placeholder for the upcoming S2S key)

### mc-status

- **Repo**: `MicroClub-USTHB/mc-status` (Bun + React 19 SSR + `bun:sqlite`)
- **Auth**: None (public read-only endpoints).
- **Key Endpoints**:
  - `GET /` — SSR HTML status page (`text/html`) showing project checks, 24h/7d uptime, and recent outages
  - `GET /healthz` — Liveness probe returning `200 ok` (`text/plain`)
- **Known Gap — JSON API Gap**:
  - `mc-status` currently exposes **no JSON status endpoint** (no `/api/status` or `/api/health`).
  - **Required remediation**: Add a `GET /api/status` JSON route in `mc-status` so `cheesomlette` can consume structured probe and uptime data instead of scraping HTML from `/`.
- **Env Vars**:
  - `MC_STATUS_URL` (e.g. `https://status.164-68-103-224.sslip.io`)
