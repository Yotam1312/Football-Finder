---
gsd_state_version: 1.0
milestone: v2.4
milestone_name: — Community Safety & Account Polish
status: in_progress
stopped_at: Phase 29 verified, reviewed and recorded (steps 6–8) — waiting for user approval to commit + open PR (step 9)
last_updated: "2026-12-22T00:00:00.000Z"
last_activity: 2026-12-22 — Phase 29 verified (145 tests, browser checklist), code review fixes applied, summaries written
progress:
  total_phases: 1
  completed_phases: 1
  total_plans: 2
  completed_plans: 2
  percent: 100
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-27)

**Core value:** A traveler or local types a city and date range and instantly sees every football match happening there — no Googling, no scattered sites.
**Current focus:** v2.4 Phase 29 — commit per plan and open the PR (branch `phase-29-community-safety-account-polish`)

## Current Position

Phase: 29 of 29 (Community Safety & Account Polish) — milestone v2.4
Branch: phase-29-community-safety-account-polish
Plans: 29-01 backend ✓, 29-02 frontend ✓ — SUMMARY files written
Workflow step: 8 done (record) → next: step 9 Finish (needs user approval)
Next actions:
  1. User approves → commits on the phase branch: chore (workflow hooks), feat(29-01), feat(29-02), docs(29)
  2. Push branch, open PR to main; after merge mark milestone v2.4 complete
Last activity: 2026-12-22 — Verified (tsc, 145/145 tests, lint, build, API run, browser checklist 7/7); code-review fixes (exact ADMIN_EMAILS match, non-blocking reset email, race fixes)

Progress v2.4: [██████████] 2/2 plans verified

## Performance Metrics

**Velocity (v2.2):**
- Total plans completed: 9
- Phases completed: 5
- Timeline: 2026-03-25 → 2026-03-27 (3 days)

**By Phase (v2.2):**

| Phase | Plans | Duration |
|-------|-------|----------|
| 19 — DB + Backend | 2 | ~1 day |
| 20 — Stadium Guide Hub | 3 | ~1 day |
| 21 — Stadium Detail Page | 1 | ~1 day |
| 22 — Stadium Transport Detail | 2 | ~1 day |
| 23 — Stadium Page Structure | 1 | < 1 hour |
| Phase 24 P01 | 3 | 3 tasks | 5 files |

## Accumulated Context

### Decisions

- v2.2: JSON fields for stadium transport data (airport, travel times, budget, payment) — flexible schema without migrations per content update
- v2.2: Leaflet + OpenStreetMap for maps — no API key, free, interactive
- v2.3: Phase 25 (Multi-Game Search) gets its own backend endpoint — parallel city queries, grouped response
- [Phase 25]: GET /api/matches/multi-search uses repeated city/from/to query params (shareable URL, same as single search); max 10 legs per trip; results page switches on ?mode=multi
- [Phase 28]: FanBase team page reuses the stadium-page hero layout; filter pills keep the old ?tab= slugs so existing links work; empty-state CTAs reuse the tab's pre-selected post type and the existing AuthGateModal for guests
- [Phase 27]: Featured Stadiums = top 6 by capacity from GET /api/stadiums/featured (stadiums without capacity skipped; section hidden when empty); hub hero switched from slate to the brand green
- [Phase 26]: Tab content stored as 3 nullable JSON columns on Stadium; active tab lives in ?tab= (same pattern as FanBase team page); each tab shows an empty state when its JSON is null
- [Phase 29]: Admins = exact-match emails in ADMIN_EMAILS (no role column); posts auto-hide at 3 reports via Post.reported; reset tokens SHA-256 hashed, 1 h, single use; known limitations listed in 29-01-SUMMARY.md
- [Phase 24]: Removed haversineKm, nearbyStadiums, and pubRecPosts as dead code with no active consumers; kept gettingTherePosts and primaryTeam as active fields
- [Phase 24 P02]: transportType validation uses local VALID_TRANSPORT_TYPES constant (not Prisma enum import) — matches existing postType validation pattern; getTeamById derives stadiumId with separate findFirst query, same pattern as getTeamsByLeague

### Pending Todos

- Add transport data to stadium records (CSV/SQL) — user-managed after Phase 19 migration
- Add lat/lng coordinates to stadium records — user-managed
- Verify stadium `capacity` values (approximate figures seeded via `npm run seed:stadium-capacity`)
- Seed `matchdayGuide`, `foodAndDrink`, `stadiumRules` JSON data per stadium (demo content for Emirates + Anfield via `npm run seed:stadium-guide` — needs real verification)
- Phase 29 follow-ups (see 29-01/29-02 SUMMARY → Known Limitations): permanent "Keep", sign out sessions on reset, Escape-to-close on report modal
- Pre-flight for global league expansion (v3.0): upgrade API-Football plan, verify league IDs, MLS timezone table

### Blockers/Concerns

- API-Football free plan capped at seasons 2022-2024 — need paid plan before v3.0 league work
- New tab content (Matchday Guide, Food & Drink, Stadium Rules) requires manual seeding — no automated import in v2.3

## Session Continuity

Last session: 2026-03-29T08:37:26.000Z
Stopped at: Completed 24-02-PLAN.md
Resume file: None
