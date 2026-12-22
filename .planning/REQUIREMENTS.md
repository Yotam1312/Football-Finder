# Requirements — v2.5 Launch Readiness

**Milestone goal:** Get the site ready to go public once it is deployed: automated frontend tests, the account and moderation gaps left from Phase 29 closed, and Privacy + Terms pages.

**Status:** Phase 30 complete (2026-12-22) — Phase 31 next

Previous milestone: [v2.4 requirements archive](milestones/v2.4-REQUIREMENTS.md)

---

## v2.5 Requirements

### Frontend tests (Phase 30)

- [x] **TEST-01**: `npm test` in `frontend/` runs Vitest + React Testing Library (jsdom); API calls are mocked so tests never hit the network; the command is part of the workflow checks
- [x] **TEST-02**: Key user flows have tests — home search form → results, login success/error, report a post (guest tip, modal, submit, thanks state), forgot/reset password (generic message, mismatch, success, invalid link)
- [x] **TEST-03**: ErrorBoundary (shows the error screen, resets on navigation) and useDocumentTitle have unit tests

### Account & moderation hardening (Phase 31)

- [ ] **ACC-01**: Emails are case-insensitive: stored trimmed and lower-case; register, login, forgot password and Google sign-in find the same account for `Fan@Example.com` and `fan@example.com`; a migration lower-cases existing emails and stops with a clear message if two accounts would clash
- [ ] **ACC-02**: Resetting or changing a password signs out every other session of that user (their old cookie is refused on the next request); the browser that made the change stays signed in
- [ ] **MOD-05**: An admin's Keep decision lasts: reports made before it no longer count toward hiding, and the post is hidden again only after 3 new reports
- [ ] **UX-03**: The report modal closes with Escape, moves focus into itself on open, and returns focus to the Report button on close

### Privacy & Terms (Phase 32)

- [ ] **LEGAL-01**: A `/privacy` page explains what data is stored (account, posts, photos, favorites, the sign-in cookie), why, how long, and how to delete it (account delete on Profile)
- [ ] **LEGAL-02**: A `/terms` page sets out community rules (matching the report reasons), how moderation works, and that match data comes from a third party and may be wrong
- [ ] **LEGAL-03**: Footer links to both pages on every page; sign-up (email form and Google button) shows "By creating an account you agree to the Terms and Privacy Policy" with links

---

## Future Requirements (Deferred)

- Global league expansion (South America, MLS, Asia) — v3.0 (needs paid API-Football plan)
- Live scores — v3.0
- FanBase post search / keyword search — v3.0
- Trending posts cross-team feed — v3.0
- Google One Tap overlay — future minor update
- Push notifications / email match reminders — not yet prioritized

---

## Out of Scope (v2.5)

- Cloud deployment — a later milestone, once the user says everything is ready
- Cookie-consent banner — the site sets only the sign-in cookie (strictly necessary); revisit if analytics are added
- Lawyer-reviewed legal text — pages are a clear plain-language starting point; the user reviews them before launch
- End-to-end browser tests (Playwright/Cypress) — component tests only for now
- Admin roles in the database, banning users, email verification, real SMTP — same as v2.4

---

## Traceability

| Requirement | Phase | Plan | Status |
|-------------|-------|------|--------|
| TEST-01 | Phase 30 | 30-01 | Complete |
| TEST-02 | Phase 30 | 30-02 | Complete |
| TEST-03 | Phase 30 | 30-01 | Complete |
| ACC-01 | Phase 31 | — | Pending |
| ACC-02 | Phase 31 | — | Pending |
| MOD-05 | Phase 31 | — | Pending |
| UX-03 | Phase 31 | — | Pending |
| LEGAL-01 | Phase 32 | — | Pending |
| LEGAL-02 | Phase 32 | — | Pending |
| LEGAL-03 | Phase 32 | — | Pending |
