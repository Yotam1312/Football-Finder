---
phase: 29-community-safety-account-polish
plan: "01"
subsystem: backend
tags: [moderation, reports, admin, password-reset, favorites, prisma]
one_liner: "PostReport + PasswordResetToken tables, report endpoint with 3-report auto-hide, ADMIN_EMAILS-guarded moderation API, hashed single-use reset tokens, favorites with team details"
dependency_graph:
  requires: [Phase 28]
  provides: [MOD-01, MOD-02, MOD-03, MOD-04, AUTH-01, AUTH-02, AUTH-03, PROF-01]
  affects: [backend/src/controllers/posts.controller.ts, backend/src/controllers/admin.controller.ts, backend/src/controllers/auth.controller.ts, backend/src/controllers/users.controller.ts]
tech_stack:
  added: []
  patterns: [unique-constraint dedupe, env allow-list for admins, hashed tokens, conditional updateMany claim]
key_files:
  created:
    - backend/prisma/migrations/20261222171454_post_reports_and_password_reset/migration.sql
    - backend/src/utils/isAdminEmail.ts
    - backend/src/__tests__/moderation.test.ts
    - backend/src/__tests__/passwordReset.test.ts
  modified:
    - backend/prisma/schema.prisma
    - backend/src/middleware/adminAuth.middleware.ts
    - backend/src/controllers/posts.controller.ts
    - backend/src/routes/posts.routes.ts
    - backend/src/controllers/admin.controller.ts
    - backend/src/routes/admin.routes.ts
    - backend/src/controllers/auth.controller.ts
    - backend/src/routes/auth.routes.ts
    - backend/src/services/email.service.ts
    - backend/src/controllers/users.controller.ts
    - backend/src/routes/users.routes.ts
    - backend/src/__tests__/users.test.ts
    - backend/.env.example
    - README.md
decisions:
  - Admins are listed in ADMIN_EMAILS (no role column); the match is exact because registration stores emails as typed and does not verify them
  - A post is hidden at REPORTS_TO_HIDE = 3 by setting the existing Post.reported flag, which public feeds already filter on
  - Reset tokens are 32 random bytes, stored only as SHA-256, 1-hour TTL, single use; the token is claimed with updateMany(usedAt null) before the password changes
  - forgot-password never awaits the email send, so errors and timing can't reveal registered emails
  - Favorites league comes from the team's first home match (demo data has no standings)
metrics:
  completed: 2026-12-22
  tests: 145/145 (22 suites)
---

# Phase 29 Plan 01: Backend Summary

**One-liner:** Backend for post reporting and moderation, forgot/reset password and richer favorites. It has two new tables, eight endpoints and 29 tests in the two new suites.

## What Was Built

### Database (migration `20261222171454_post_reports_and_password_reset`)
- `PostReport`: postId, userId, reason, details?, createdAt. `@@unique([postId, userId])` allows one report per user per post. It cascades when its post or user is deleted.
- `PasswordResetToken`: userId, `tokenHash` (unique), expiresAt, usedAt?, createdAt. It cascades with the user.

### Reporting — `POST /api/posts/:postId/report` (requireAuth)
- Reasons: Spam / Offensive / Misleading / Other. Details are optional, up to 500 characters.
- Returns:
  - 404 if the post doesn't exist;
  - 400 for your own post;
  - 409 if you already reported it, including when two identical requests race (Prisma error P2002 is caught);
  - otherwise 201 `{ reported, hidden }`.
- At 3 reports the post's `reported` flag is set and it disappears from the FanBase and stadium feeds.

### Moderation — `/api/admin/reports` (requireAuth + requireAdminUser)
- `requireAdminUser` re-reads the user from the database on every request and checks `isAdminEmail`. `GET /api/auth/me` returns `isAdmin` for the frontend.
- `GET /reports` lists reported posts, most reported first, with reasons, reporter names and dates.
- `POST /reports/:postId/keep` deletes the reports and shows the post again, in one transaction.
- `DELETE /reports/:postId` deletes the upvotes and then the post, in one transaction. Reports go with the post by cascade.

### Password reset — `/api/auth/forgot-password`, `/api/auth/reset-password` (both strictLimiter)
- forgot-password always returns the same 200 message. For a real account it:
  - removes older unused tokens;
  - stores the SHA-256 of a new token;
  - sends the link `${FRONTEND_URL}/reset-password?token=…` in the background. Locally the email is caught by Ethereal, and the backend logs a preview URL.
- reset-password:
  - needs a password of at least 8 characters;
  - gives the same 400 for an unknown, used or expired link;
  - claims the token so a link works only once, even under a race, then saves the bcrypt hash and signs the user in (cookie).

### Favorites — `GET /api/users/favorites`
- Returns `favoriteTeamIds`, which existing callers still use, plus `teams[]` (id, name, logoUrl, leagueName, country), sorted by name.

## Verification
- `npx tsc --noEmit` exits 0. `npm test` passes all 22 suites and 145 tests. `prisma migrate status` shows 12 migrations, up to date.
- Manual API run against a temporary server on port 3002, using throwaway `@test.local` users that were deleted afterwards:
  - every report path: own post 400, first 201, duplicate 409, third report hides, guest 401;
  - admin 403/200, keep, remove;
  - reset: generic answers, one token row with a 64-character hash, single use, expiry, login with the new password works and the old password fails.
- The user's browser checklist passed. It covered reporting, moderation, the reset email flow and My Teams.

## Code Review (step 7) — fixed
1. **Critical:** the admin email check ignored case and spaces while registration doesn't normalise or verify emails. Anyone could register `Admin@Example.com` and become admin. The match is now exact, with a regression test. The `.env.example` and README now say "write it exactly as registered".
2. **Important:** forgot-password returned 500 when the email send failed for a real account, which revealed that the account exists. The email is now sent in the background with `.catch` logging, and a test covers it.
3. **Important:** added 401/403 tests for keep and remove that assert nothing changes, plus a test that a bad post ID gets 400.
4. **Minor:**
   - a reset-token race is fixed with `updateMany({ usedAt: null })`;
   - a double-click report race now returns 409 instead of 500;
   - a stale route comment was fixed.

## Known Limitations (not fixed, accepted for now)
- **Keep isn't permanent:** clearing the reports lets the same users report and hide the post again. A later fix could add `Post.reviewedAt` and ignore older reports.
- **Reset doesn't sign out other sessions:** JWTs are stateless and last 7 days. A later fix could add `passwordChangedAt` and check it in `requireAuth`.
- A Google-only account can add a password through reset. This needs inbox access, so it's harmless.
- Removing a post leaves its photo file behind. The existing `deletePost` behaves the same way.
- Team post-count badges (`_count.posts`) still include hidden posts. This was already the case before this phase.
- Emails are case-sensitive across the app: `Me@x.com` and `me@x.com` are separate accounts. This was already the case before this phase.
