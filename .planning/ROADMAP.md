# Roadmap: Football Finder

## Milestones

- [x] **v1.0** — Foundation & Launch (8 phases, 24 plans, 32/32 requirements) — *Shipped 2026-03-19* — [Archive](.planning/milestones/v1.0-ROADMAP.md)
- [x] **v2.0 — Global & Real-Time** — OAuth, Photo Upload, Date Filters, UI Polish, Mobile Feel (5 phases, 12 plans) — *Shipped 2026-03-24* — [Archive](.planning/milestones/v2.0-ROADMAP.md)
- [x] **v2.1 — Transport & Polish** — Admin auth, match detail polish, transport guide redesign, stadium transport component, community transport tips (5 phases, 7 plans, 10/10 requirements) — *Shipped 2026-03-24* — [Archive](.planning/milestones/v2.1-ROADMAP.md)
- [x] **v2.2 — Stadium Guide** — Stadium directory hub, individual stadium pages with Leaflet map + full transport guide, canonical page structure (5 phases, 9 plans, 21/21 requirements) — *Shipped 2026-03-27* — [Archive](.planning/milestones/v2.2-ROADMAP.md)
- [x] **v2.3 — Multi-Game Search & UX Overhaul** — Tech debt sweep, multi-city trip planning search, stadium detail tabbed redesign, hub refresh, FanBase team page overhaul (5 phases, 14 plans, 35/35 requirements) — *Completed 2026-12-22* — [Archive](.planning/milestones/v2.3-ROADMAP.md)
- [x] **v2.4 — Community Safety & Account Polish** — Post reporting + moderation, forgot password, My Teams, error screen, page titles (1 phase, 2 plans, 10/10 requirements) — *Completed 2026-12-22 (PR #3)* — [Archive](.planning/milestones/v2.4-ROADMAP.md)
- [ ] **v2.5 — Launch Readiness** — Frontend tests, account & moderation hardening, Privacy + Terms (3 phases, 10 requirements) — *In progress (Phase 30 complete)*

---

<details>
<summary>v1.0 — Foundation & Launch (Phases 1-8) — SHIPPED 2026-03-19</summary>

Phases 1-8 delivered the full v1.0 product: match discovery across 10 European leagues, FanBase browsing and posting, three-level auth, match detail pages, static pages, mobile responsiveness, and post-launch tech debt cleanup. 32/32 requirements shipped.

See: [.planning/milestones/v1.0-ROADMAP.md](.planning/milestones/v1.0-ROADMAP.md)

</details>

<details>
<summary>v2.0 — Global & Real-Time (Phases 9-13) — SHIPPED 2026-03-24</summary>

Phases 9-13 replaced email+password with Google OAuth, added Azure Blob photo uploads for Seat Tip posts, introduced date quick-select and time-of-day filter chips, polished the UI (sticky navbar, new logo, real flags, rotating testimonials), and added a mobile-app-like feel with a bottom nav bar and page fade transitions.

See: [.planning/milestones/v2.0-ROADMAP.md](.planning/milestones/v2.0-ROADMAP.md)

</details>

<details>
<summary>v2.1 — Transport & Polish (Phases 14-18) — SHIPPED 2026-03-24</summary>

Phases 14-18 locked down the admin sync endpoint with API key auth, polished the match detail page (hero pill, CTA card), fully redesigned the transportation guide, added a "Getting to [Stadium]" component on match detail backed by DB data, and introduced a "Getting There" FanBase tab with community transport tips. 10/10 requirements shipped.

See: [.planning/milestones/v2.1-ROADMAP.md](.planning/milestones/v2.1-ROADMAP.md)

</details>

<details>
<summary>v2.2 — Stadium Guide (Phases 19-23) — SHIPPED 2026-03-27</summary>

Phases 19-23 transformed the Transportation Guide into a full stadium directory: DB coordinates + search/detail API, hub page with debounced search and Country→League→Team browse, individual stadium pages with an interactive Leaflet map, rich JSON transport sections (airport routes, travel times, budget, payment), community tips linked to FanBase, and a canonical section order. 21/21 requirements shipped.

See: [.planning/milestones/v2.2-ROADMAP.md](.planning/milestones/v2.2-ROADMAP.md)

</details>

---

<details>
<summary>v2.3 — Multi-Game Search & UX Overhaul (Phases 24-28) — COMPLETE 2026-12-22</summary>

Phases 24-28 swept v2.2 tech debt, added multi-city trip search (grouped results per city), redesigned the stadium detail page into 4 tabs (Transport, Matchday Guide, Food & Drink, Stadium Rules), refreshed the Stadium Guide hub (crests, capacity, Featured Stadiums), and redesigned the FanBase team page (filter pills, category empty states). 35/35 requirements shipped.

See: [.planning/milestones/v2.3-ROADMAP.md](.planning/milestones/v2.3-ROADMAP.md)

</details>

---

<details>
<summary>v2.4 — Community Safety & Account Polish (Phase 29) — COMPLETE 2026-12-22</summary>

Phase 29 added post reporting with 3-report auto-hide and an `ADMIN_EMAILS`-guarded `/admin` moderation queue, forgot/reset password with hashed single-use tokens, a My Teams card on the profile, an app-wide error screen and per-page browser titles. It also introduced the step-by-step workflow (CLAUDE.md + hooks). 10/10 requirements shipped (PR #3).

See: [.planning/milestones/v2.4-ROADMAP.md](.planning/milestones/v2.4-ROADMAP.md)

</details>

---

### 🚧 v2.5 — Launch Readiness (Phases 30-32) — IN PROGRESS

**Milestone Goal:** Get the site ready to go public once it is deployed: automated frontend tests as a safety net, the account and moderation gaps left from Phase 29 closed, and Privacy + Terms pages in place.

## Phases

- [x] **Phase 30: Frontend Tests** - Vitest + React Testing Library set up; tests for search, login, report and password-reset flows
- [ ] **Phase 31: Account & Moderation Hardening** - Case-insensitive emails, sign out other sessions on password reset/change, permanent admin Keep, accessible report modal
- [ ] **Phase 32: Privacy & Terms** - /privacy and /terms pages, footer links, agreement line on sign-up

## Phase Details

### Phase 30: Frontend Tests
**Goal**: The frontend has an automated test suite, so later changes can be built test-first and regressions are caught before the browser checklist
**Depends on**: Phase 29
**Requirements**: TEST-01, TEST-02, TEST-03
**Success Criteria** (what must be TRUE):
  1. `npm test` in `frontend/` runs Vitest with React Testing Library in a jsdom browser environment, with no real network calls
  2. Tests cover the home search form (fills city + dates, goes to results), login (success and error message), reporting a post (guest tip, modal, submit, "Reported — thanks") and forgot/reset password (generic message, mismatched passwords, success, invalid link)
  3. ErrorBoundary and useDocumentTitle have their own tests
  4. The workflow checks (CLAUDE.md, Stop hook) include the frontend tests
**Plans**: 2 plans

Plans:
- [x] 30-01: Test setup — Vitest + RTL + jsdom, setup.ts, mockFetch, renderWithProviders, useDocumentTitle + ErrorBoundary tests, Stop hook runs npm test
- [x] 30-02: Flow tests — HomePage search (+ label ids), Login, report a post, forgot/reset password

### Phase 31: Account & Moderation Hardening
**Goal**: Close the account and moderation gaps recorded as known limitations in Phase 29
**Depends on**: Phase 30
**Requirements**: ACC-01, ACC-02, MOD-05, UX-03
**Success Criteria** (what must be TRUE):
  1. `Fan@Example.com` and `fan@example.com` are the same account for register, login, forgot password and Google sign-in; existing emails are stored lower-case
  2. After a password reset or password change, every other signed-in browser of that user is signed out on its next request; the browser that made the change stays signed in
  3. After an admin presses Keep, the post stays visible; the reports already made no longer count, and it is hidden again only by 3 new reports
  4. The report window closes with Escape, puts focus inside itself when it opens, and returns focus to the Report button when it closes
**Plans**: TBD

### Phase 32: Privacy & Terms
**Goal**: Visitors can read how their data is used and the community rules before signing up
**Depends on**: Phase 31
**Requirements**: LEGAL-01, LEGAL-02, LEGAL-03
**Success Criteria** (what must be TRUE):
  1. `/privacy` explains what is stored (account, posts, photos, favorites, the sign-in cookie), why, and how to delete it
  2. `/terms` sets out the community rules (matching the report reasons), how moderation works, and that match data may be wrong
  3. Both pages are linked from the footer on every page, and sign-up (email and Google) says "By creating an account you agree to the Terms and Privacy Policy" with links
**Plans**: TBD

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1–8. Foundation → Tech Debt | v1.0 | 24/24 | Complete | 2026-03-19 |
| 9–13. OAuth → Mobile Feel | v2.0 | 12/12 | Complete | 2026-03-24 |
| 14–18. Admin Auth → Getting There FanBase | v2.1 | 7/7 | Complete | 2026-03-24 |
| 19–23. Stadium Guide | v2.2 | 9/9 | Complete | 2026-03-27 |
| 24. Code Cleanup & Tech Debt | v2.3 | 2/2 | Complete | 2026-03-29 |
| 25. Multi-Game Search | v2.3 | 3/3 | Complete | 2026-12-19 |
| 26. Stadium Detail Redesign | v2.3 | 4/4 | Complete | 2026-12-19 |
| 27. Stadium Guide Hub Redesign | v2.3 | 2/2 | Complete | 2026-12-22 |
| 28. FanBase Team Page Redesign | v2.3 | 3/3 | Complete | 2026-12-22 |
| 29. Community Safety & Account Polish | v2.4 | 2/2 | Complete | 2026-12-22 |
| 30. Frontend Tests | v2.5 | 2/2 | Complete | 2026-12-22 |
| 31. Account & Moderation Hardening | v2.5 | 0/? | Not started | - |
| 32. Privacy & Terms | v2.5 | 0/? | Not started | - |
