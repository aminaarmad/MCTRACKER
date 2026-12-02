# cheesomlette

Backend aggregator service for the `MicroClub-USTHB` ecosystem. It provides a unified API for the frontend team by consolidating authentication, Discord role/permission fetching, org GitHub activity, HR/event data, and service health into a single Fastify + TypeScript service.

## Role

- **Unified Login & Session Management**: Integrates with MCID SSO so frontend clients authenticate through one backend.
- **Role & Permission Fetching**: Queries MCID for Discord server members, roles, and resolved permissions.
- **Org Repo & Project Tracking**: Aggregates GitHub contribution metrics from DevLeaderboard, event/staff/team data from HR-Events, and service uptime from mc-status.
- **Frontend BFF**: Exposes normalized JSON responses and local SQLite persistence (`drizzle-orm` + `better-sqlite3`).

## Stack

- Node.js `>=22`, TypeScript, pnpm
- Fastify (`@fastify/cors`, `@fastify/cookie`)
- Zod (env & schema validation)
- Drizzle ORM + `better-sqlite3`
- Vitest (testing)

## Quickstart

```bash
cp .env.example .env
pnpm install
pnpm dev
```

Run tests and typechecks:

```bash
pnpm test
pnpm typecheck
```

## Upstream Services

| Service | Purpose | Auth / Status | Docs |
| --- | --- | --- | --- |
| **MCID** | SSO login, Discord members, roles, permissions | `X-API-Key` (`prefix.secret`) + SSO | [docs/integration-architecture.md](docs/integration-architecture.md#mcid) |
| **DevLeaderboard** | Org GitHub commits, PRs, reviews, issues | Public read; IP rate-limited refresh | [docs/integration-architecture.md](docs/integration-architecture.md#devleaderboard) |
| **HR-Events** | Club events, participants, staff, teams | **S2S auth gap** (`hr_session` cookie only) | [docs/integration-architecture.md](docs/integration-architecture.md#hr-events) |
| **mc-status** | Service uptime & probe monitoring | **JSON API gap** (HTML `/` & `/healthz` only) | [docs/integration-architecture.md](docs/integration-architecture.md#mc-status) |

See [docs/integration-architecture.md](docs/integration-architecture.md) for endpoint details, auth flows, environment variables, and known integration gaps.
