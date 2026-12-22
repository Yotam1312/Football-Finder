import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { useNavigate } from 'react-router-dom';
import { mockFetch, takeUnexpectedRequests } from './mockFetch';
import { renderWithProviders, FAN } from './renderWithProviders';
import { useAuth } from '../hooks/useAuth';

describe('mockFetch', () => {
  it('answers a known request and records its JSON body', async () => {
    const calls = mockFetch({ 'POST /api/things': { status: 201, body: { ok: true } } });

    const res = await fetch('/api/things', { method: 'POST', body: JSON.stringify({ a: 1 }) });

    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true });
    expect(calls.body('POST /api/things')).toEqual({ a: 1 });
    expect(calls.count('POST /api/things')).toBe(1);
  });

  it('ignores the query string when matching', async () => {
    mockFetch({ 'GET /api/search': { body: [] } });
    const res = await fetch('/api/search?city=London');
    expect(res.status).toBe(200);
  });

  it('rejects a request the test did not set up, naming it', async () => {
    mockFetch({});
    await expect(fetch('/api/unknown')).rejects.toThrow('GET /api/unknown');
    // Also remembered, so setup.ts can fail the test even if the app swallowed the error.
    // Taking it here clears the list, so this test itself still passes.
    expect(takeUnexpectedRequests()).toEqual(['GET /api/unknown']);
    expect(takeUnexpectedRequests()).toEqual([]);
  });

  it('can simulate a network failure', async () => {
    mockFetch({ 'GET /api/down': 'network-error' });
    await expect(fetch('/api/down')).rejects.toThrow();
  });
});

describe('renderWithProviders', () => {
  const WhoAmI = () => {
    const { user, isLoading } = useAuth();
    if (isLoading) return <p>loading</p>;
    return <p>{user ? `signed in as ${user.name}` : 'guest'}</p>;
  };

  it('signs in the given user through GET /api/auth/me', async () => {
    renderWithProviders(<WhoAmI />, { user: FAN });
    expect(await screen.findByText(`signed in as ${FAN.name}`)).toBeInTheDocument();
  });

  it('is a guest by default', async () => {
    renderWithProviders(<WhoAmI />);
    expect(await screen.findByText('guest')).toBeInTheDocument();
  });

  it('shows where the app navigated to', async () => {
    const GoButton = () => {
      const navigate = useNavigate();
      return <button onClick={() => navigate('/results?city=Paris')}>Go</button>;
    };
    renderWithProviders(<GoButton />, { route: '/start' });
    expect(screen.getByTestId('location')).toHaveTextContent('/start');

    screen.getByRole('button', { name: 'Go' }).click();
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/results?city=Paris'));
  });
});
