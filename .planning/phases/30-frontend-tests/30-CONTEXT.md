# Phase 30 — Frontend Tests — Design (CONTEXT)

**Status:** Design written 2026-12-22, waiting for user approval (workflow step 2 gate)
**Milestone:** v2.5 Launch Readiness (Phase 30 of 30–32)
**Requirements:** TEST-01, TEST-02, TEST-03 (see `.planning/REQUIREMENTS.md`)
**Why first:** with a test suite in place, Phases 31–32 can build their frontend changes test-first,
and regressions show up before the manual browser checklist.

---

## 1. Tools (decided with the user)

**Vitest + React Testing Library, with `fetch` stubbed in each test.** New **dev-only** libraries
(nothing ships to users): `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`,
`@testing-library/jest-dom`.

- **Why Vitest, not Jest:** it reads `vite.config.ts` directly, so Vite, ESM, TypeScript and Tailwind imports
  just work. Jest (which the backend uses) would need Babel or ts-jest setup for a Vite app.
- **Why no Mock Service Worker:** the app calls the API with plain `fetch()` in about 20 files, and a small
  helper that replaces `fetch` covers that with one fewer library and nothing new to learn.
- Rejected: Jest + RTL (extra config), MSW (extra library), Playwright/Cypress end-to-end (out of scope for v2.5).

## 2. Setup

**`vite.config.ts`**, new `test` block:
- `environment: 'jsdom'` and `setupFiles: ['./src/test/setup.ts']`;
- test files are `*.test.ts(x)` next to the file they test.

The Vitest and jest-dom type definitions are registered so `tsc -b` and `npm run build` still pass.

**`package.json` scripts:** `"test": "vitest run"` (used by the checks) and `"test:watch": "vitest"`.

**`src/test/setup.ts`** runs before every test file:
- loads the jest-dom matchers (`toBeInTheDocument`, `toHaveAttribute`, …);
- after each test, runs `cleanup()` and restores stubbed globals and mocks, so tests can't leak into each other;
- makes `fetch` fail loudly by default, so a call no test prepared becomes a clear error and real network
  calls can't happen.

**`src/test/renderWithProviders.tsx`** gives the same providers as `main.tsx`:
- `QueryClientProvider` with a fresh client per test and `retry: false`, so failures show at once;
- `MemoryRouter` starting at `route`;
- `AuthProvider`.

The `user` option answers `GET /api/auth/me` (guest = `null`, fan, or admin) so a test picks who is signed in.
It also renders a tiny "current location" probe, which lets tests assert where navigation went.
It does not use StrictMode, so effects run once, as they do in production.

```tsx
renderWithProviders(<LoginPage />, { route: '/login', user: null });
```

**`src/test/mockFetch.ts`** sets up fake API answers by `"METHOD /path"`, and records every request
so tests can check the URL and JSON body that were sent:

```ts
const calls = mockFetch({
  'POST /api/posts/5/report': { status: 201, body: { reported: true, hidden: false } },
});
expect(calls.body('POST /api/posts/5/report')).toMatchObject({ reason: 'Spam' });
```

A request with no matching entry throws, with the method and path in the error message.

## 3. What is tested (about 25 tests in 7 files)

Tests act like a user: they find elements by label, role or visible text, type and click with `user-event`,
and check what appears on screen. They never look at component state.

| File | Cases |
|---|---|
| `pages/HomePage.test.tsx` | city + From/To + Search → `/results?city=…&from=…&to=…`; empty city → stays; **Today** chip fills both dates (fake clock); multi-game with 2 legs → `mode=multi` params in trip order |
| `pages/LoginPage.test.tsx` | success → body has email + password, goes to `/`; 401 → "Invalid email or password."; network error → "Something went wrong."; `?error=cancelled` message; "Forgot password?" links to `/forgot-password`; Google button present (its full-page redirect is not followed in jsdom) |
| `components/fanbase/PostCardActions.test.tsx` | guest → "Log in to report", nothing sent; author → no Report button; fan → modal, pick Spam, details, submit → body `reason: 'Spam'` → "Reported — thanks"; 409 → also "Reported — thanks" |
| `pages/ForgotPasswordPage.test.tsx` | any email → same "check your inbox" message; 429 → "Too many attempts" |
| `pages/ResetPasswordPage.test.tsx` | no token → "Request a new link"; < 8 chars or mismatch → error and nothing sent; success → `{ token, password }` sent, goes to `/`; 400 → server's "invalid or has expired" text + request-a-new-link |
| `components/ErrorBoundary.test.tsx` | throwing child → "Something went wrong" with Reload / Go Home; route change (`resetKey`) clears it |
| `hooks/useDocumentTitle.test.tsx` | `'Arsenal'` → "Arsenal \| Football Finder"; `null` → "Football Finder" |

**One small source change:** the HomePage City / From / To `<label>`s get `htmlFor` with a matching `id` on
their inputs. Today they aren't linked, so screen readers and `getByLabelText` can't connect them. Nothing
changes visually or in behaviour.

## 4. Showing each test can fail (TDD for existing code)

These tests cover code that already works, so they pass at once. For each new test file, the behaviour is
broken once on purpose (e.g. change the "Reported — thanks" text or the request body). The test must go red;
then the change is undone and the test goes green again. Each task in the plans records this check.

## 5. Risks

- **Dates:** the Today chip and default dates depend on the current day. Those tests set "now" to a fixed
  date with `vi.useFakeTimers({ toFake: ['Date'] })`, so the result is the same whenever they run.
- **Google sign-in** does `window.location` redirects, which jsdom can't follow, so tests only check the button exists.
- **Leaflet / framer-motion:** these aren't on the tested screens. If an import still breaks under jsdom, that
  module is replaced in `setup.ts`, with a comment saying why.
- **Stop-hook time:** about 15–20 s in total when source changed, and none when it didn't (fingerprint cache).

## 6. Workflow changes

- `.claude/hooks/checks.js`: after frontend lint + build, runs `npm test` in `frontend/`; a failure blocks the
  stop with the test output, like the other checks.
- `CLAUDE.md` → Checks line: frontend `npm run lint`, `npm run build`, `npm test`.
- The backend Jest suite (~35 s, needs the DB) stays in the verify step.

## 7. Plans

- **30-01 Test setup:**
  - install the 5 dev libraries;
  - add the `test` block and type definitions;
  - add `setup.ts`, `renderWithProviders`, `mockFetch`;
  - write the `useDocumentTitle` + `ErrorBoundary` tests (they prove the setup works);
  - add the npm scripts and the Stop hook + CLAUDE.md checks.
- **30-02 Flow tests:** HomePage label ids, then the HomePage, Login, PostCardActions, ForgotPassword and
  ResetPassword tests.

## 8. Done when

- `npm test` in `frontend/` passes (about 25 tests, 7 files) and the Stop hook runs it.
- Frontend lint and build, backend `tsc` and backend `npm test` all still pass.
- The red-check was done for every test file.
- The code review over the branch is clean, or its findings are fixed.
- Browser check: only a glance at the home page search form, since nothing else changes for users.
