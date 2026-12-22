---
phase: 30-frontend-tests
plan: "02"
subsystem: frontend (tests)
tags: [flow-tests, search, login, report, password-reset, accessibility]
one_liner: "21 flow tests for home search, login, reporting a post and forgot/reset password; HomePage labels linked to their inputs"
dependency_graph:
  requires: [30-01]
  provides: [TEST-02]
  affects: [frontend/src/pages/HomePage.tsx]
tech_stack:
  added: []
  patterns: [user-event + accessible queries, fake Date for "today", waitFor on the location probe]
key_files:
  created:
    - frontend/src/pages/HomePage.test.tsx
    - frontend/src/pages/LoginPage.test.tsx
    - frontend/src/pages/ForgotPasswordPage.test.tsx
    - frontend/src/pages/ResetPasswordPage.test.tsx
    - frontend/src/components/fanbase/PostCardActions.test.tsx
  modified:
    - frontend/src/pages/HomePage.tsx
decisions:
  - Date inputs are set with fireEvent.change (typing into type="date" is unreliable in jsdom)
  - Only Date is faked in the Today test, so user-event's own timers keep working
  - Navigation is checked with waitFor on the location probe (the probe is always on screen)
  - The Google button is only checked for presence; its full-page redirect can't run in jsdom
metrics:
  completed: 2026-12-22
  tests: 21 new (35 total, 8 files)
---

# Phase 30 Plan 02: Flow Tests Summary

**One-liner:** The main things a fan does now have automated tests that drive the real screens: searching, logging in, reporting a post, and resetting a password. Writing them showed that the HomePage search labels weren't linked to their inputs, and that is now fixed.

## What Was Built
- **HomePage (4 tests):**
  - city + dates → `/results?city=…&from=…&to=…`;
  - an empty city stays on the page;
  - the **Today** chip fills both dates, with the clock pinned to 13 Jan 2027;
  - a multi-game trip → `mode=multi` with the stops in trip order.
- **LoginPage (5):**
  - success sends the email and password, refreshes who is signed in, and goes to `/`;
  - a 401 shows "Invalid email or password.";
  - a network error shows "Something went wrong.";
  - the Google-cancelled message;
  - the "Forgot password?" link, and the Google button is present.
- **Reporting a post (5):**
  - a guest sees "Log in to report" and nothing is sent;
  - the author gets no Report button;
  - a fan picks Spam and adds details, the body sent is `{ reason: 'Spam', details }`, and the card shows "Reported — thanks";
  - with no reason picked, it says "Please choose a reason.";
  - a 409 is treated as done.
- **ForgotPasswordPage (2):** the same "if an account exists" message and the email sent; a 429 shows "Too many attempts".
- **ResetPasswordPage (5):**
  - with no token, a link to request one;
  - a password under 8 characters, or two that don't match, is rejected and nothing is sent;
  - success sends `{ token, password }` and goes to `/`;
  - an expired link shows the server's message and a "Request a new link" option.
- **App change:** `HomePage.tsx` City/From/To labels now have `htmlFor` with matching ids (`search-city`, `search-from`, `search-to`). This helps screen readers. It looks and works exactly as before.

## Verification
- Frontend `npm test`: 35/35 in 8 files. `npm run lint` 0, `npm run build` 0.
- Backend: `tsc` 0, Jest 145/145.
- Red check per file, each failing as expected and then restored:
  - HomePage: swapped from/to;
  - Login: a different 401 text, and, after review, removing `refreshAuth()` gave "expected 1 to be 2";
  - Report: a lower-cased reason;
  - Forgot: 429 → 430;
  - Reset: the mismatch check removed, which was caught as an unexpected POST.
- Before writing the tests, the three single-search tests failed because the labels weren't linked. The label fix made them pass.
- Browser glance (user): the home page search form should look and work the same.

## Review (spec + whole-branch quality, step 7)
- **Spec compliance:** ✅. The test code matches the plan block for block. The total is 35 = 14 + 21.
- **Fixed after review:**
  - **Important:** the Login and Reset navigation checks used `findByTestId('location')`, which returns at once because the probe is always there. They now `waitFor` the URL text.
  - **Minor:** the Login success test also checks that the signed-in state is refreshed (`GET /api/auth/me` twice).
- **Left as they are (minor):**
  - A request fired while a test is being cleaned up would be counted against the next test. This is rare.
  - The Stop hook output shows only its last 40 lines.
  - No test fails on React `act()` warnings. stderr is clean today.

## Known Limitations
- The tests check the URL handed to the results page; they don't render the results page itself.
- Two descriptions still leave the tests out of the Stop hook text: the local `CLAUDE.md` Hooks line and the `statusMessage` in `.claude/settings.json`. Both are left for the user to decide.
