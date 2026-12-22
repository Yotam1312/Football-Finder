import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginPage } from './LoginPage';
import { renderWithProviders, FAN } from '../test/renderWithProviders';

const fillAndSubmit = async (email = 'fan@example.com', password = 'secret123') => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Log in' }));
};

describe('LoginPage', () => {
  it('sends the email and password and goes to the home page on success', async () => {
    const { calls } = renderWithProviders(<LoginPage />, {
      route: '/login',
      api: { 'POST /api/auth/login': { body: { user: FAN } } },
    });

    await fillAndSubmit();

    // The location probe is always on screen, so wait for its text to change (not just for it to exist)
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/));
    expect(calls.body('POST /api/auth/login')).toEqual({ email: 'fan@example.com', password: 'secret123' });
    // Signed-in state is refreshed: once on load, once after logging in
    expect(calls.count('GET /api/auth/me')).toBe(2);
  });

  it('shows an error for a wrong email or password', async () => {
    renderWithProviders(<LoginPage />, {
      route: '/login',
      api: { 'POST /api/auth/login': { status: 401, body: { error: 'Invalid credentials' } } },
    });

    await fillAndSubmit();

    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/login');
  });

  it('shows a general error when the server cannot be reached', async () => {
    renderWithProviders(<LoginPage />, { route: '/login', api: { 'POST /api/auth/login': 'network-error' } });

    await fillAndSubmit();

    expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument();
  });

  it('explains when Google sign-in was cancelled', () => {
    renderWithProviders(<LoginPage />, { route: '/login?error=cancelled' });
    expect(screen.getByText('Sign-in was cancelled. Please try again.')).toBeInTheDocument();
  });

  it('links to the forgot-password page and offers Google sign-in', () => {
    renderWithProviders(<LoginPage />, { route: '/login' });
    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password');
    // Clicking it does a full-page redirect, which jsdom can't follow, so only check it is there
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument();
  });
});
