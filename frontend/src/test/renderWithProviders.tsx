/* eslint-disable react-refresh/only-export-components -- test helper: only used by tests, never hot-reloaded */
import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import type { AuthUser } from '../types';
import { mockFetch, type FakeApi } from './mockFetch';

// Ready-made users for tests
export const FAN: AuthUser = {
  id: 2, name: 'Fan', email: 'fan@example.com', level: 3, age: null, country: null,
  favoriteClubId: null, avatarUrl: null, accountType: 'email', isAdmin: false,
};
export const AUTHOR: AuthUser = { ...FAN, id: 1, name: 'Author', email: 'author@example.com' };

// Shows the current URL so tests can check where the app navigated to
const LocationProbe = () => {
  const location = useLocation();
  return <div data-testid="location">{location.pathname + location.search}</div>;
};

interface Options {
  route?: string;          // starting URL, e.g. '/reset-password?token=abc'
  user?: AuthUser | null;  // who is signed in (answers GET /api/auth/me); default: guest
  api?: FakeApi;           // other fake API answers this test needs
}

// renderWithProviders — renders a component inside the same providers as main.tsx
// (React Query, router, auth), with a fake API. Returns RTL's result plus the recorded calls.
export function renderWithProviders(ui: ReactElement, { route = '/', user = null, api = {} }: Options = {}) {
  const calls = mockFetch({
    'GET /api/auth/me': user ? { body: { user } } : { status: 401, body: { error: 'Not signed in' } },
    ...api,
  });

  // A fresh client per test; no retries so a failed request shows its error at once
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  const result = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <AuthProvider>
          {ui}
          <LocationProbe />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );

  return { ...result, calls };
}
