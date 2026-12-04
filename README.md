# MCTRACKER

Micro Club project tracker for **MicroClub-USTHB** — see what the club is building, who works on it, and how each project is doing.

**Live:** https://cheesomlette.vercel.app

## The original vision

MCTRACKER was meant to be the club's unified project dashboard, built as a frontend on top of a backend-for-frontend (`cheesomlette`) that aggregates MicroClub's internal services:

| Service | Role |
| --- | --- |
| **MCID** | Discord SSO login, members, roles and permissions |
| **DevLeaderboard** | Organization GitHub activity (commits, PRs, reviews, issues) |
| **HR-Events** | Club events, participants, staff and teams |
| **mc-status** | Service uptime and health |

The backend (Fastify + SQLite + Drizzle) would track org repositories and project members locally, and expose one API to the frontend. The full integration design lives in the backend branch's `docs/integration-architecture.md`.

## What this deployment does

MCID is not available at the moment, so this hosted version showcases the tracker with public data instead of SSO:

- **Projects** = MicroClub-USTHB GitHub repositories, fetched with the GitHub API
- **Contributors** = repo contributors (GitHub usernames and avatars)
- **Blocked status** = repos with no push/update in the last 30 days
- **Members** = the org's public GitHub members
- **Leaderboard** = cached DevLeaderboard data for the org

The login page is a preview (Discord SSO is not wired), and the data is shipped as a static snapshot (`public/data.json`) so the site runs on Vercel without a backend. When MCID is available again, the plan is to restore the SSO flow through the `cheesomlette` backend.

## What it does

- Home: hero, featured projects, how it works
- Projects: browse/filter/sort projects, explore a project modal with progress, about, contributors and achievements
- My account: org members and projects (signed-in roles when MCID is back)
- Add/Edit project forms with live preview

## Dev

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
```

## Data snapshot

The app reads `public/data.json` (repos, contributors, org members, leaderboard).
Set `VITE_GITHUB_ORG` / `VITE_GITHUB_TOKEN` in `.env` if you want to refresh from live GitHub data.

## Repo history

The full stack lived across branches: `backend` / `backend-integration` (Fastify BFF), `frontend` / `frontend-reconcile` (UI), and this `main` branch, which now carries the frontend plus the GitHub-backed deploy.
