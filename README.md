<p align="center">
  <img src="./frontend/src/assets/FootBall Finder Logo.png" alt="Football Finder Logo" width="400"/>
</p>

# Football Finder

Football fans travel. Matches happen everywhere. Finding them shouldn't be hard.

**Football Finder** is a match discovery platform that lets you search any European city and instantly see every game happening there — the teams, the stadium, the kick-off time, and how to get there. No more jumping between league sites, Google searches, and club calendars. One search, every match.

Beyond discovery, each team has a **FanBase** — a community space where fans share seat tips, pub recommendations, and match-day advice. Real knowledge from real fans, for every ground in Europe.

---

## Features

- Search matches by city and date range across 10 European leagues
- Multi-Game trip search — plan a trip across several cities and dates, with results grouped per city
- Full match detail — teams, venue, local kick-off time, standings, and ticket links
- Google Maps directions to every stadium
- FanBase pages for every team — browse by Country → League → Team or search directly
- Community posts organized by type: Seat Tips (with photos), Pubs & Food, Local Crowd, I'm Going, Getting There
- Stadium Guide — searchable stadium directory with an interactive map and a full transport guide per stadium
- Accounts with Google sign-in or email + password — post, upvote, edit, and save favorite teams
- Forgot-password flow — single-use reset link by email, valid for 1 hour
- My Teams on the Profile page — every team you saved with ♥, one tap from its FanBase
- Post reporting and moderation — fans report bad posts; a post is hidden after 3 reports and admins review the queue at `/admin`
- No account needed to browse — fully public

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL on Azure via Prisma ORM |
| Match Data | API-Football — nightly sync across 10 leagues |
| Animations | Framer Motion |
| Deployment | Azure (backend + DB) · Vercel (frontend) |

---

## Run Locally

Everything runs on your machine — no cloud services needed. Photos are saved to `backend/uploads/` and the contact form uses a free Ethereal test inbox.

**Requirements:** Node.js 20+, and either Docker or a local PostgreSQL 16.

```bash
# 1. Install dependencies
npm install
npm install --prefix backend
npm install --prefix frontend

# 2. Start the database (PostgreSQL 16 in Docker)
docker compose up -d

# 3. Create the backend config — the defaults work as-is for local development
cp backend/.env.example backend/.env

# 4. Create the database tables
npm run db:migrate --prefix backend

# 5. Fill the database (see "Data" below)
npm run seed:demo-matches --prefix backend
npm run seed:stadium-capacity --prefix backend   # optional — shows Featured Stadiums on the hub

# 6. Start backend (port 3001) + frontend (port 5173)
npm run dev
```

Open **http://localhost:5173** and search for `london`, `manchester`, `liverpool`, or `newcastle upon tyne`.

> **No Docker?** Install PostgreSQL 16 and create the same user and database that `docker-compose.yml` uses:
> `CREATE USER football WITH PASSWORD 'football' CREATEDB;` then `CREATE DATABASE football_finder OWNER football;`

### Data

| Command (run in `backend/`) | What it does | Needs |
|---|---|---|
| `npm run seed:demo-matches` | Premier League teams, stadiums, and 16 fake upcoming matches (dates relative to today) | Nothing |
| `npm run sync` | Real fixtures + standings for all 10 leagues from API-Football | `API_FOOTBALL_KEY` in `.env` |
| `npm run seed:fanbase` | Demo FanBase users and posts | Teams in the DB (demo matches or sync) |
| `npm run seed:stadium-transport` | Demo transport guides for Emirates, Barcelona, Allianz Arena, Anfield | Stadiums in the DB |
| `npm run seed:stadium-guide` | Demo Matchday Guide, Food & Drink, and Stadium Rules tabs for Emirates and Anfield | Stadiums in the DB |
| `npm run seed:stadium-capacity` | Seating capacities for well-known stadiums (powers Featured Stadiums on the hub) | Stadiums in the DB |

On the free API-Football plan the sync is capped at season 2024 (all past matches) — use the demo matches to see upcoming games. Run `node prisma/seed-test-matches.js --clean` and then seed again to move the demo dates forward.

### Admin & email (local)

- **Moderation:** put your account's email — written exactly as you registered it — in `ADMIN_EMAILS` in `backend/.env` (comma-separated for several), restart the backend, sign in, and open **Profile → Moderation** (or go to `/admin`).
- **Password reset emails:** with `SMTP_USER` empty, no real email is sent. The backend console prints a `Password reset email preview:` link — open it to see the email and click the reset link.

### Tests

```bash
npm test --prefix backend      # needs the local database running
```

---

## Covered Leagues

England · Spain · Germany · Italy · France — top 2 leagues per country, 10 total.

---

## Roadmap

| Version | Description | Status |
|---|---|---|
| v1.0 — Foundation & Launch | Match search, match details, FanBase browsing and posting, accounts | ✅ Shipped |
| v2.0 — Global & Real-Time | Google sign-in, photo uploads, date and time filters, mobile bottom nav | ✅ Shipped |
| v2.1 — Transport & Polish | Match page redesign, transport guide, Getting There community tips | ✅ Shipped |
| v2.2 — Stadium Guide | Stadium directory, stadium pages with map and full transport guide | ✅ Shipped |
| v2.3 — Multi-Game Search & UX Overhaul | Tech debt cleanup · multi-city trip search · stadium page tabs · Stadium Guide and FanBase redesigns | ✅ Complete |
| v2.4 — Community Safety & Account Polish | Post reporting + moderation · forgot/reset password · My Teams · error screen · page titles | ✅ Complete |
| v3.0 — Global Leagues | South America, MLS, Asia, live scores | 🔜 Planned |
