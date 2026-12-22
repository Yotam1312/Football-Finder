# Roadmap: Football Finder

## Milestones

- [x] **v1.0** — Foundation & Launch (8 phases, 24 plans, 32/32 requirements) — *Shipped 2026-03-19* — [Archive](.planning/milestones/v1.0-ROADMAP.md)
- [x] **v2.0 — Global & Real-Time** — OAuth, Photo Upload, Date Filters, UI Polish, Mobile Feel (5 phases, 12 plans) — *Shipped 2026-03-24* — [Archive](.planning/milestones/v2.0-ROADMAP.md)
- [x] **v2.1 — Transport & Polish** — Admin auth, match detail polish, transport guide redesign, stadium transport component, community transport tips (5 phases, 7 plans, 10/10 requirements) — *Shipped 2026-03-24* — [Archive](.planning/milestones/v2.1-ROADMAP.md)
- [x] **v2.2 — Stadium Guide** — Stadium directory hub, individual stadium pages with Leaflet map + full transport guide, canonical page structure (5 phases, 9 plans, 21/21 requirements) — *Shipped 2026-03-27* — [Archive](.planning/milestones/v2.2-ROADMAP.md)
- [x] **v2.3 — Multi-Game Search & UX Overhaul** — Tech debt sweep, multi-city trip planning search, stadium detail tabbed redesign, hub refresh, FanBase team page overhaul (5 phases, 14 plans, 35/35 requirements) — *Completed 2026-12-22* — [Archive](.planning/milestones/v2.3-ROADMAP.md)
- [x] **v2.4 — Community Safety & Account Polish** — Post reporting + moderation, forgot password, My Teams, error screen, page titles (1 phase, 2 plans, 10/10 requirements) — *Completed 2026-12-22 (PR #3)*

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

### ✅ v2.4 — Community Safety & Account Polish (Phase 29) — COMPLETE (2026-12-22, PR #3)

**Milestone Goal:** Make the community safe to open up (fans can report bad posts, admins can review them) and close the account and UX gaps found in the 2026-12-22 project review: forgot password, saved teams on the profile, a crash screen, and per-page browser titles.

> Phase 29 was built on 2026-12-22 before the step-by-step workflow existed (see CLAUDE.md → Workflow). Its CONTEXT and PLAN files were written afterwards to record what was built; verification, review and commit still run through the normal steps.

## Phases

- [x] **Phase 29: Community Safety & Account Polish** - Post reporting + admin moderation, forgot/reset password, My Teams on profile, error boundary, page titles

## Phase Details

### Phase 29: Community Safety & Account Polish
**Goal**: Fans can report posts and admins can moderate them; email+password users can reset a forgotten password; the profile lists saved teams; a crash shows a friendly screen; every page has its own browser title
**Depends on**: Phase 28
**Requirements**: MOD-01, MOD-02, MOD-03, MOD-04, AUTH-01, AUTH-02, AUTH-03, PROF-01, UX-01, UX-02
**Success Criteria** (what must be TRUE):
  1. A signed-in user who is not the author sees "Report" on every post, picks a reason, and the report is saved once per user; guests are asked to log in
  2. A post reported by 3 different users disappears from all public feeds without any admin action
  3. A user whose email is in `ADMIN_EMAILS` sees a Moderation link on the profile; `/admin` lists reported posts (most reported first, with reasons) and can Keep (clears reports, post visible again) or Remove (deletes it); everyone else gets 403 from the API
  4. "Forgot password?" on the login page emails a link that works once, expires after 1 hour, sets the new password and signs the user in; the form never reveals whether an email is registered
  5. The profile page has a "My Teams" card listing favorited teams with crest and league, each linking to its FanBase page
  6. A render crash in any page shows "Something went wrong" with Reload / Go Home instead of a blank page; navigating away clears it
  7. Every page sets a specific browser tab title (e.g. "Arsenal vs Chelsea | Football Finder")
**Plans**: 2 plans

Plans:
- [x] 29-01: Backend — PostReport + PasswordResetToken tables, report endpoint, admin moderation endpoints, forgot/reset endpoints, favorites with team details, tests
- [x] 29-02: Frontend — Report button + modal, /admin page, forgot/reset pages, My Teams card, ErrorBoundary, useDocumentTitle on every page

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
