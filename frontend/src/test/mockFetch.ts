import { vi } from 'vitest';

// One fake answer. 'network-error' makes fetch reject, like a dropped connection.
export type FakeAnswer = { status?: number; body?: unknown } | 'network-error';

// Fake API: "METHOD /path" → answer, e.g. { 'POST /api/auth/login': { status: 401 } }
export type FakeApi = Record<string, FakeAnswer>;

interface RecordedCall {
  key: string;     // "METHOD /path" (query string removed)
  url: string;     // full URL as the app requested it
  body: unknown;   // parsed JSON body, or undefined
}

// Requests a test made without setting up an answer for them
const unexpectedRequests: string[] = [];

// Returns the unexpected requests so far and empties the list (setup.ts calls this after each test)
export function takeUnexpectedRequests(): string[] {
  return unexpectedRequests.splice(0);
}

// mockFetch — replaces the global fetch for the current test.
// Returns the recorded requests so the test can check what the app sent.
export function mockFetch(api: FakeApi) {
  const list: RecordedCall[] = [];

  const fakeFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const method = (init?.method ?? 'GET').toUpperCase();
    const key = `${method} ${url.split('?')[0]}`;
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
    list.push({ key, url, body });

    const answer = api[key];
    if (answer === undefined) {
      // Remember it: the app often catches fetch errors (e.g. shows "Something went wrong"),
      // so a throw alone could go unnoticed. setup.ts fails the test if this list isn't empty.
      unexpectedRequests.push(key);
      throw new Error(`Unexpected request in test: ${key} — add it to the fake API`);
    }
    if (answer === 'network-error') {
      throw new TypeError('Failed to fetch');
    }
    return new Response(JSON.stringify(answer.body ?? {}), {
      status: answer.status ?? 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });

  vi.stubGlobal('fetch', fakeFetch);

  return {
    list,
    count: (key: string) => list.filter((c) => c.key === key).length,
    // Body of the most recent request with this key
    body: (key: string) => list.filter((c) => c.key === key).at(-1)?.body,
  };
}
