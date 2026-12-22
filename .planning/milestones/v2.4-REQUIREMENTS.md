# Requirements — v2.4 Community Safety & Account Polish

**Milestone goal:** Make the community safe to open up (fans report bad posts, admins review them) and close the account and UX gaps found in the 2026-12-22 project review.

**Status:** Phase 29 built (2026-12-22, before the workflow existed) — verifying and reviewing

Previous milestone: [v2.3 requirements archive](milestones/v2.3-REQUIREMENTS.md)

---

## v2.4 Requirements

### Moderation

- [x] **MOD-01**: Every post shows a "Report" action to signed-in users who are not its author; choosing a reason (Spam / Offensive / Misleading / Other) plus optional details (≤ 500 chars) saves a report; guests are prompted to log in
- [x] **MOD-02**: A user can report a given post only once (second attempt → 409) and cannot report their own post (400)
- [x] **MOD-03**: A post reported by 3 different users (`REPORTS_TO_HIDE`) is hidden from all public feeds automatically (sets the existing `Post.reported` flag)
- [x] **MOD-04**: Admins — signed-in users whose email is in `ADMIN_EMAILS` — get a `/admin` moderation queue listing every reported post (most reported first, with each reason, reporter and date) and can **Keep** (clear reports, show the post again) or **Remove** (delete the post); the API returns 403 to everyone else

### Account — forgot password

- [x] **AUTH-01**: The login page links to a "Forgot password?" form; submitting it always shows the same "if an account exists…" message (no email enumeration) and is rate-limited
- [x] **AUTH-02**: The emailed reset link carries a random token that is stored only as a SHA-256 hash, works once, expires after 1 hour, and replaces any older unused link for that user
- [x] **AUTH-03**: Opening the link lets the user set a new password (≥ 8 chars, typed twice), after which they are signed in; an invalid, used or expired link shows an error with a "request a new link" option. Locally (no SMTP) the backend logs an Ethereal preview URL for the email

### Profile

- [x] **PROF-01**: The profile page has a "My Teams" card listing every favorited team (crest, name, league · country) linking to its FanBase page, with an empty state that points to FanBase; `GET /api/users/favorites` also returns team details while keeping `favoriteTeamIds` for existing callers

### UX

- [x] **UX-01**: A render error in any page shows a "Something went wrong" screen (Reload page / Go Home) instead of a blank page; navigation stays usable and moving to another page clears the error
- [x] **UX-02**: Every page sets a specific browser tab title in the form "<page> | Football Finder" (dynamic for match, team, stadium, league and search pages; plain "Football Finder" on the home page)

---

## Future Requirements (Deferred)

- Global league expansion (South America, MLS, Asia) — v3.0 (needs paid API-Football plan)
- Live scores — v3.0
- FanBase post search / keyword search — v3.0
- Trending posts cross-team feed — v3.0
- Privacy policy and terms pages — before any public launch
- Frontend automated tests — not yet scheduled
- Log out other sessions after a password reset (JWTs stay valid until they expire) — future
- Google One Tap overlay — future minor update
- Push notifications / email match reminders — not yet prioritized

---

## Out of Scope (v2.4)

- Admin roles stored in the database / admin management UI — `ADMIN_EMAILS` env var is enough while local
- Banning users or editing other people's posts as admin
- Email verification on registration
- Real email delivery (SMTP provider) — Ethereal test inbox locally

---

## Traceability

| Requirement | Phase | Plan | Status |
|-------------|-------|------|--------|
| MOD-01 | Phase 29 | 29-01, 29-02 | Complete |
| MOD-02 | Phase 29 | 29-01 | Complete |
| MOD-03 | Phase 29 | 29-01 | Complete |
| MOD-04 | Phase 29 | 29-01, 29-02 | Complete |
| AUTH-01 | Phase 29 | 29-01, 29-02 | Complete |
| AUTH-02 | Phase 29 | 29-01 | Complete |
| AUTH-03 | Phase 29 | 29-01, 29-02 | Complete |
| PROF-01 | Phase 29 | 29-01, 29-02 | Complete |
| UX-01 | Phase 29 | 29-02 | Complete |
| UX-02 | Phase 29 | 29-02 | Complete |
