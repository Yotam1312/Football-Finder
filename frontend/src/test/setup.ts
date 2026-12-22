// Runs before every test file (see "test.setupFiles" in vite.config.ts).
import '@testing-library/jest-dom/vitest'; // adds matchers like toBeInTheDocument()
import { afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { mockFetch, takeUnexpectedRequests } from './mockFetch';

// No real network calls in tests: start every test with an empty fake API.
// Any request before the test sets up its own answers counts as unexpected (see afterEach).
beforeEach(() => {
  mockFetch({});
});

// Start every test from a clean slate
afterEach(() => {
  const unexpected = takeUnexpectedRequests();

  cleanup();               // remove whatever the test rendered
  vi.unstubAllGlobals();   // undo vi.stubGlobal (fetch)
  vi.restoreAllMocks();    // undo vi.spyOn (e.g. silenced console.error)
  vi.useRealTimers();      // undo a fake clock

  // A request the test didn't prepare fails the test, even if the app caught the error
  if (unexpected.length > 0) {
    throw new Error(`Unexpected request(s) in this test: ${unexpected.join(', ')} — add them to the fake API`);
  }
});
