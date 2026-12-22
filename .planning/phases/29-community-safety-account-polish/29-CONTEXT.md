# Phase 29 — Community Safety & Account Polish — Design (CONTEXT)

**Status:** Retro design — written 2026-12-22 after the code was built, to record the decisions.
**Requirements:** MOD-01..04, AUTH-01..03, PROF-01, UX-01, UX-02 (see `.planning/REQUIREMENTS.md`)
**Origin:** 2026-12-22 project review listed what was missing before the app is "perfect locally":
an unusable `reported` flag, no password reset, favorites never shown, blank screen on crash, one title for every page.

---

## 1. Post reporting + moderation (MOD-01..04)

**Data — new `PostReport` table** (not a counter on `Post`):
- `postId`, `userId`, `reason`, `details?`, `createdAt`; `@@unique([postId, userId])` so each user reports a post once.
- `onDelete: Cascade` from both Post and User — deleting a post or an account removes its reports; no manual cleanup.
- Keeps the reasons and who reported, which the admin needs to decide.

**Auto-hide at 3 reports** (`REPORTS_TO_HIDE = 3` in `posts.controller.ts`):
- Hiding on the first report would let one person silence any post; 3 distinct users is a simple brake.
- Reuses the existing `Post.reported` boolean — feeds already filter `reported: false`
  (`fanbase.controller.ts` posts feed, `stadium.controller.ts` community tips). No feed changes needed.
- Below the threshold the post stays visible but already shows up in the admin queue.

**Who may report:** any signed-in user (`requireAuth`) except the author. Reasons are a fixed list
(`Spam`, `Offensive`, `Misleading`, `Other`) validated like the existing `VALID_POST_TYPES` pattern.

**Who is an admin — `ADMIN_EMAILS` env var** (comma-separated, case-insensitive):
- `backend/src/utils/isAdminEmail.ts`; `requireAdminUser` middleware in `adminAuth.middleware.ts`
  runs after `requireAuth` and looks the user up, so removing an email takes effect immediately.
- No role column / admin UI: one or two admins locally, no migration, no way to grant yourself admin from the app.
- `GET /api/auth/me` exposes `isAdmin` only so the frontend can show the Moderation link; the API checks on every call.
- The existing `x-admin-api-key` sync endpoint is untouched (machine-to-machine).

**Admin actions** (`/api/admin/reports`): list (most-reported first) · `POST /:postId/keep` (delete reports +
`reported=false`, in a transaction) · `DELETE /:postId` (delete upvotes then post, in a transaction; reports cascade).

## 2. Forgot / reset password (AUTH-01..03)

- New `PasswordResetToken` table: `tokenHash` (unique), `expiresAt`, `usedAt?`, `userId` (cascade).
- Token = 32 random bytes (hex); **only its SHA-256 is stored**, so a database leak can't reset passwords.
- 1-hour expiry; a new request deletes the user's older unused tokens; the token is marked used, not deleted (audit).
- `POST /api/auth/forgot-password` always returns the same message → no email enumeration. Google-only users
  can also use it (it gives them a password) — acceptable and simple.
- `POST /api/auth/reset-password` sets the password and signs the user in (`setAuthCookie`) — they proved email ownership.
- Both routes use the existing `strictLimiter` (20 / 15 min / IP).
- Email via the existing `email.service.ts` transporter; locally (no `SMTP_USER`) Ethereal logs a preview URL.
- **Known limitation (deferred):** existing JWT sessions stay valid until they expire after a reset.

## 3. My Teams on the profile (PROF-01)

- Extend `GET /api/users/favorites` instead of adding an endpoint: keep `favoriteTeamIds` (used by
  `TeamFanBasePage`), add `teams[]` with name, logo, league, country.
- League comes from one of the team's home matches — same approach as the FanBase team search
  (teams have no direct league column; demo data has no standings).
- Frontend `MyTeamsSection` with React Query, `staleTime: 0` because favorites change on another page.

## 4. Error screen (UX-01)

- One class `ErrorBoundary` (React has no hook for this) wrapping the routes in `App.tsx`, inside Navbar/BottomNav
  so navigation keeps working; `resetKey = location.pathname` clears the error on navigation.
- Detects failed lazy-page downloads and words the message as a connection problem.

## 5. Page titles (UX-02)

- `useDocumentTitle(title)` hook → `"<title> | Football Finder"`, or plain `"Football Finder"` when null.
- Called near the top of every page (before early returns); dynamic pages pass the loaded name.
- No react-helmet — not worth a dependency for titles only.

---

## Files

Backend: `prisma/schema.prisma` + migration `20261222171454_post_reports_and_password_reset`,
`controllers/{posts,admin,auth,users}.controller.ts`, `routes/{posts,admin,auth}.routes.ts`,
`middleware/adminAuth.middleware.ts`, `services/email.service.ts`, `utils/isAdminEmail.ts`, `.env.example`.

Frontend: `components/fanbase/{ReportPostModal,PostCardActions}.tsx`, `pages/{AdminPage,ForgotPasswordPage,ResetPasswordPage}.tsx`,
`components/{MyTeamsSection,ErrorBoundary}.tsx`, `hooks/useDocumentTitle.ts`, `App.tsx`, `types/index.ts`, every page (title hook).
