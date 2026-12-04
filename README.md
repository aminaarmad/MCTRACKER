# MCTRACKER

Micro Club project tracker — browse org projects, see members, and track progress.

**Live:** https://cheesomlette.vercel.app

## What it does

- Shows Micro Club (MicroClub-USTHB) GitHub repositories as projects
- Fetches repo contributors (names + avatars) from GitHub
- Marks projects as **Blocked** when there has been no activity for more than 30 days
- Uses a static snapshot (`public/data.json`) so it works on Vercel without a backend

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
Set `VITE_GITHUB_ORG` / `VITE_GITHUB_TOKEN` if you want to refresh from live GitHub data.
