---
phase: 29-community-safety-account-polish
plan: "02"
subsystem: frontend
tags: [moderation, report-modal, admin-page, password-reset, profile, error-boundary, document-title]
one_liner: "Report button + modal, /admin moderation page, forgot/reset password pages, My Teams card, app-wide ErrorBoundary, per-page tab titles"
dependency_graph:
  requires: [29-01]
  provides: [MOD-01, MOD-04, AUTH-01, AUTH-03, PROF-01, UX-01, UX-02]
  affects: [frontend/src/App.tsx, frontend/src/pages/ProfilePage.tsx, frontend/src/components/fanbase/PostCardActions.tsx]
tech_stack:
  added: []
  patterns: [React Query mutations, class error boundary with resetKey, small custom hook]
key_files:
  created:
    - frontend/src/components/fanbase/ReportPostModal.tsx
    - frontend/src/pages/AdminPage.tsx
    - frontend/src/pages/ForgotPasswordPage.tsx
    - frontend/src/pages/ResetPasswordPage.tsx
    - frontend/src/components/MyTeamsSection.tsx
    - frontend/src/components/ErrorBoundary.tsx
    - frontend/src/hooks/useDocumentTitle.ts
  modified:
    - frontend/src/App.tsx
    - frontend/src/types/index.ts
    - frontend/src/components/fanbase/PostCardActions.tsx
    - frontend/src/pages/ProfilePage.tsx
    - frontend/src/pages/LoginPage.tsx
    - frontend/src/components/MultiGameResults.tsx
    - frontend/src/pages/*.tsx (useDocumentTitle on every page)
decisions:
  - The /admin page hides itself for non-admins as a convenience only; the API (requireAdminUser) is the real guard
  - ErrorBoundary wraps the lazy-route Suspense and resets on route change (resetKey = pathname); chunk-load errors get a "Reload page" hint
  - useDocumentTitle formats "<title> | Football Finder"; null gives plain "Football Finder" (home)
metrics:
  completed: 2026-12-22
  lint: pass
  build: pass
---

# Phase 29 Plan 02: Frontend Summary

**One-liner:** These are the screens for the 29-01 backend: reporting posts, the moderation queue, forgot and reset password, and My Teams. It also adds a crash screen and a browser tab title for every page.

## What Was Built

- **Report a post:**
  - `PostCardActions` shows **Report** to signed-in users on posts that aren't theirs, and "Log in to report" to guests.
  - `ReportPostModal` offers a choice of reason, optional details (500 characters max, with a counter) and a submit button that disables while sending.
  - Afterwards the card shows "Reported — thanks". A 409 is treated the same way.
- **Moderation page `/admin`:**
  - It lists reported posts, most reported first, with each reason, reporter and date, and a "Hidden" badge. The **Keep** and **Remove** buttons refresh the list.
  - Non-admins see a "not allowed" message.
  - The Profile page shows a **Moderation** link when `/me` returns `isAdmin`.
- **Forgot / reset password:**
  - LoginPage has a "Forgot password?" link that opens `/forgot-password`. That page shows the same generic message for any email.
  - `/reset-password?token=…` asks for the new password twice (at least 8 characters) and signs the user in on success.
  - A bad, used or expired link shows an error with a "Request a new link" button.
- **My Teams:** a `MyTeamsSection` card on the Profile page shows each favorite team's crest, name and "league · country", linking to its FanBase page. With no favorites, it shows an empty state that links to FanBase.
- **ErrorBoundary:** a crash in any page shows "Something went wrong" with **Reload page** and **Go Home**. The navbar keeps working, and moving to another page clears the error.
- **Tab titles:** `useDocumentTitle` is on every page:
  - dynamic titles for match, team, stadium, league, search and multi-game results;
  - plain "Football Finder" on the home page.
- Routes `/forgot-password`, `/reset-password` and `/admin` are lazy-loaded in `App.tsx`. The types `AuthUser.isAdmin`, `FavoriteTeam` and `ReportedPost` were added.

## Verification
- `npm run lint` exits 0 and `npm run build` exits 0. The Stop hook ran the same checks after every change.
- **The user's browser checklist passed on all 7 points (2026-12-22):**
  1. Report → "Reported — thanks"; reporting again does nothing new.
  2. A guest sees "Log in to report".
  3. The Moderation link and `/admin` list the report; Keep and Remove both work.
  4. Forgot password → Ethereal preview → reset → signed in → login with the new password.
  5. Favorite Arsenal → it appears under My Teams → clicking it goes back to Arsenal.
  6. Tab titles change per page.
  7. The error screen appears, and navigating away clears it.

## Code Review (step 7)
- No frontend issues above Minor. The reviewer noted that the UI code is clean, that all user text is escaped by React, and that hooks are called in a valid order.

## Known Limitations
- `ReportPostModal` can't be closed with Escape and doesn't move focus into itself when it opens. This is a small accessibility gap.
- There are no frontend automated tests. This is already listed as deferred in REQUIREMENTS.md.
