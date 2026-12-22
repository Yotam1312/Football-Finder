import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ResetPasswordPage } from './ResetPasswordPage';
import { renderWithProviders } from '../test/renderWithProviders';

const ROUTE = '/reset-password?token=abc123';
const EXPIRED = 'This reset link is invalid or has expired. Please request a new one.';

const fill = async (password: string, confirm: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('New password'), password);
  await user.type(screen.getByLabelText('Confirm new password'), confirm);
  await user.click(screen.getByRole('button', { name: 'Save new password' }));
};

describe('ResetPasswordPage', () => {
  it('without a token, points to the forgot-password page', () => {
    renderWithProviders(<ResetPasswordPage />, { route: '/reset-password' });
    expect(screen.getByRole('link', { name: 'Request a reset link' })).toHaveAttribute('href', '/forgot-password');
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument();
  });

  it('rejects a password shorter than 8 characters without sending it', async () => {
    const { calls } = renderWithProviders(<ResetPasswordPage />, { route: ROUTE });
    await fill('short', 'short');
    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument();
    expect(calls.count('POST /api/auth/reset-password')).toBe(0);
  });

  it('rejects two different passwords without sending them', async () => {
    const { calls } = renderWithProviders(<ResetPasswordPage />, { route: ROUTE });
    await fill('newpassword1', 'newpassword2');
    expect(screen.getByText("The two passwords don't match.")).toBeInTheDocument();
    expect(calls.count('POST /api/auth/reset-password')).toBe(0);
  });

  it('sends the token and new password, then goes to the home page', async () => {
    const { calls } = renderWithProviders(<ResetPasswordPage />, {
      route: ROUTE,
      api: { 'POST /api/auth/reset-password': { body: { user: { id: 2 } } } },
    });

    await fill('newpassword1', 'newpassword1');

    // The location probe is always on screen, so wait for its text to change (not just for it to exist)
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/));
    expect(calls.body('POST /api/auth/reset-password')).toEqual({ token: 'abc123', password: 'newpassword1' });
  });

  it('shows the server error and a link to request a new one for an expired link', async () => {
    renderWithProviders(<ResetPasswordPage />, {
      route: ROUTE,
      api: { 'POST /api/auth/reset-password': { status: 400, body: { error: EXPIRED } } },
    });

    await fill('newpassword1', 'newpassword1');

    expect(await screen.findByText(/invalid or has expired/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Request a new link' })).toHaveAttribute('href', '/forgot-password');
  });
});
