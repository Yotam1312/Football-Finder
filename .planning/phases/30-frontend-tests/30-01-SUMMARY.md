---
phase: 30-frontend-tests
plan: "01"
subsystem: frontend (tests) + workflow
tags: [vitest, react-testing-library, jsdom, test-helpers, stop-hook]
one_liner: "Vitest + React Testing Library in jsdom, shared helpers (setup, mockFetch, renderWithProviders), first 14 tests, and the Stop hook runs npm test"
dependency_graph:
  requires: [Phase 29]
  provides: [TEST-01, TEST-03]
  affects: [frontend/vite.config.ts, frontend/package.json, .claude/hooks/checks.js]
tech_stack:
  added: [vitest ^5.1.2, jsdom ^29.1.1, "@testing-library/react ^16.3.3", "@testing-library/dom ^10.4.2", "@testing-library/user-event ^14.6.15", "@testing-library/jest-dom ^8.0.0"]
  patterns: [fake fetch keyed by "METHOD /path", provider wrapper with location probe, unexpected-request check in afterEach]
key_files:
  created:
    - frontend/src/test/setup.ts
    - frontend/src/test/mockFetch.ts
    - frontend/src/test/renderWithProviders.tsx
    - frontend/src/test/helpers.test.tsx
    - frontend/src/hooks/useDocumentTitle.test.tsx
    - frontend/src/components/ErrorBoundary.test.tsx
  modified:
    - frontend/package.json
    - frontend/vite.config.ts
    - .claude/hooks/checks.js
decisions:
  - Vitest (reads vite.config.ts) instead of Jest; fetch is faked per test instead of adding Mock Service Worker
  - Every test starts with an empty fake API; a request no test prepared fails the test, even if the app caught the error
  - testTimeout 10 s, because cold runs can take ~3 s per test
  - The Stop hook runs the frontend tests; the backend Jest suite stays in the verify step
metrics:
  completed: 2026-12-22
  tests: 14 (3 files) after this plan; 35 (8 files) for the phase
---

# Phase 30 Plan 01: Frontend Test Setup Summary

**One-liner:** `npm test` in `frontend/` now runs Vitest + React Testing Library in jsdom, with no real network. Three small helpers make screen tests short, and the Stop hook runs the tests after every change.

## What Was Built
- **Config:** `vite.config.ts` has a `test` block (jsdom, `src/test/setup.ts`, `src/**/*.test.{ts,tsx}`, `testTimeout: 10000`). The scripts are `npm test` (`vitest run`) and `npm run test:watch`.
- **`setup.ts`:**
  - loads the jest-dom matchers;
  - starts each test with an empty fake API, so there's never a real `fetch`;
  - after each test, cleans up the screen, restores stubs, spies and the clock, then fails the test if any unexpected request was made.
- **`mockFetch.ts`:** fake answers keyed by `"METHOD /path"`, ignoring the query string. Supports `status`/`body`/`'network-error'`. It records every request (`calls.body(key)`, `calls.count(key)`) and keeps a list of unexpected ones (`takeUnexpectedRequests()`).
- **`renderWithProviders.tsx`:** the same providers as `main.tsx`: a fresh QueryClient with no retries, a MemoryRouter at `route`, and AuthProvider.
  - The `user` option answers `GET /api/auth/me`: guest by default, or the ready-made users `FAN` / `AUTHOR`.
  - A `location` probe on the page shows where the app navigated.
- **Tests (14):**
  - `useDocumentTitle` (3);
  - `ErrorBoundary` (4): the error screen, clearing it on route change, and the "check your connection" message when a page file fails to download;
  - the helpers themselves (7).
- **Workflow:** `.claude/hooks/checks.js` runs `npm test` after the frontend lint and build, and a failing test blocks the stop. The local `CLAUDE.md` Checks line was updated to match.

## Verification
- `npm test` 14/14, `npm run lint` 0, `npm run build` 0 (`tsc -b` type-checks the test files), backend `tsc` 0.
- Red checks:
  - changing the site name made 3 `useDocumentTitle` tests fail;
  - removing the error reset made the ErrorBoundary "clears the error" test fail;
  - the helper tests failed before the helpers existed.
- Stop hook: a broken assertion gave exit 2, naming `frontend tests (npm test)`; after the fix it gave exit 0.

## Review (two-stage, per plan)
- **Spec compliance:** ✅. The only deviation is a one-line `eslint-disable react-refresh/only-export-components` in `renderWithProviders.tsx`, which the plan foresaw.
- **Fixed after review:**
  - **Important:** a request a test didn't set up was swallowed by the app's own `catch`, so the test could still pass. These requests are now recorded and fail the test, shown with a throwaway test.
  - From the phase review: the default stub records requests too, and `testTimeout` was raised to 10 s.

## Known Limitations
- The fake `GET /api/auth/me` answer stays the same for the whole test. A test that needs "guest → signed in" has to answer with the user from the start.
- `mockFetch` assumes JSON string bodies and a string URL; a `Request` object's method is ignored. It can't fake a 204 response, because a 204 can't have a body. All current callers fit these limits.
- **Windows drive-letter bug, fixed in the hook:**
  - **Symptom:** the Stop hook failed three times with Vitest's "failed to find the runner".
  - **Ruled out:** two runs at once, a cold cache, a parallel build, and an upper-case `A:` path. All of these passed.
  - **Root cause:** Vitest started from a folder path with a **lower-case** drive letter (`a:\...`) loads two copies of itself. `CLAUDE_PROJECT_DIR` uses that spelling. Running `npm test` from `a:\...\frontend` reproduces it every time.
  - **Fix:** `checks.js` changes the drive letter to upper case (`A:\...`). It was proven red, then green, with both spellings.
  - **Still affected:** someone running `npm test` themselves from a terminal whose folder starts with lower-case `a:\` would see the same error. The fix there is `cd A:\...` (upper-case `A`).
- `npm install` reported 23 audit warnings across the tree, including 2 high in what ships to users (`npm audit --omit=dev`). The new libraries are dev-only, so they didn't cause those 2. They were not changed here.
