# cheesomlette

Backend aggregator service for **MicroClub-USTHB**. It unifies MicroClub's internal tools into one backend API for the frontend team, adding organization repo and project tracking on top without duplicating upstream databases.

## Why It Exists (Use Case)

MicroClub already runs separate internal applications for identity, HR/events, developer activity, and uptime monitoring. Each one is good at its own job, but using them separately means:

- Frontends have to integrate with four different APIs, auth models, and data shapes.
- There is no single place that connects **who a member is** (Discord identity and roles), **what they are building** (organization repositories and project leads), **their GitHub activity**, and **club events/teams**.

`cheesomlette` solves this by acting as a **service aggregator (BFF)**: it consumes MicroClub's internal services as upstream APIs and only persists project/repository tracking data that none of those services own.

## MicroClub Internal Repos Used

| Service | Repository | Role in `cheesomlette` | Integration Status |
| --- | --- | --- | --- |
| **MCID** | [MicroClub-USTHB/MCID](https://github.com/MicroClub-USTHB/MCID) | SSO login, session validation, Discord members, roles, and permissions | Wired (`X-API-Key` + SSO) |
| **DevLeaderboard** | [MicroClub-USTHB/DevLeaderboard](https://github.com/MicroClub-USTHB/DevLeaderboard) | Organization GitHub activity (commits, PRs, reviews, issues, scores) | Wired (public read API) |
| **HR-Events** | [MicroClub-USTHB/HR-Events](https://github.com/MicroClub-USTHB/HR-Events) | Club events, participants, staff, and teams | Documented (upstream S2S auth gap) |
| **mc-status** | [MicroClub-USTHB/mc-status](https://github.com/MicroClub-USTHB/mc-status) | Service health and uptime monitoring | Documented (upstream JSON API gap) |

## How It Works

1. **Consume, don't duplicate**: Upstream services remain the source of truth for members, roles, events, and GitHub stats. `cheesomlette` calls them over HTTP through typed clients in [`src/clients/`](src/clients/) and normalizes responses with a shared `ServiceResult<T>` wrapper.
2. **Auth & role delegation via MCID**: Users sign in through MCID SSO (`/api/auth/login` -> `/api/auth/callback`), receive an `httpOnly` session cookie, and have their live Discord roles and permissions fetched on demand via MCID's `X-API-Key` endpoints (`/api/roles/me`, `/api/roles/:discordId`).
3. **Discord <-> GitHub identity link**: `MCID` stores linked external accounts (`member_identities`) and exposes `GET /api/identities?provider=github`. `DevLeaderboard` only tracks GitHub usernames (`login`), so `cheesomlette` joins MCID's Discord-to-GitHub mapping with DevLeaderboard's org activity (`GET /api/members/github`) to tie GitHub contributions back to each Discord member without duplicating either database.
4. **Lightweight local state for org projects**: `tracked_repos` (repo name, org, status such as `active`, `in_development`, `maintained`, `done`, `inactive`, `paused`, `archived`, lead Discord ID) and `project_members` (which Discord members are involved in each repo) live in `cheesomlette`'s own SQLite database ([`src/db/schema.ts`](src/db/schema.ts)) via Drizzle ORM.
5. **Unified frontend API**: Fastify routes in [`src/routes/`](src/routes/) expose clean JSON endpoints so the frontend team only talks to one backend.

For full upstream endpoint details, auth flows, required environment variables, and known upstream gaps, see [docs/integration-architecture.md](docs/integration-architecture.md).

## Current Endpoints

- `GET /health` — Service liveness check
- `GET /api/auth/login` — Redirects to MCID SSO
- `GET /api/auth/callback` — Exchanges MCID SSO code for a session cookie
- `POST /api/auth/logout` — Revokes session and clears cookie
- `GET /api/auth/me` — Validates current session against MCID
- `GET /api/roles/me` — Returns current user's Discord roles and permissions
- `GET /api/roles/:discordId` — Returns a member's Discord roles and permissions
- `GET /api/members` — Proxies MCID's paginated server member directory
- `GET /api/members/github` — Joins MCID's Discord <-> GitHub identities with DevLeaderboard activity
- `GET /api/repos` / `POST /api/repos` / `GET /api/repos/:id` / `PATCH /api/repos/:id` / `DELETE /api/repos/:id` — Tracked organization repositories CRUD (includes `members`)
- `GET /api/repos/:id/members` / `POST /api/repos/:id/members` / `DELETE /api/repos/:id/members/:discordId` — Manage Discord members involved in a tracked repo
- `GET /api/repos/activity` — Proxies DevLeaderboard activity for the organization

## Stack

- **Runtime & Language**: Node.js `>=22`, TypeScript, pnpm
- **API**: Fastify (`@fastify/cors`, `@fastify/cookie`)
- **Validation**: Zod
- **Database**: Drizzle ORM + `better-sqlite3`
- **Testing & CI**: Vitest, GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml))

## Quickstart

```bash
cp .env.example .env
# Fill in MCID_API_URL, MCID_CLIENT_ID, MCID_API_KEY, MCID_SERVER_ID, MCID_REDIRECT_URI
pnpm install
pnpm dev
```

Build, typecheck, and test:

```bash
pnpm typecheck
pnpm test
pnpm build
```
