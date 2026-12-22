import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ForgotPasswordPage } from './ForgotPasswordPage';
import { renderWithProviders } from '../test/renderWithProviders';

const submitEmail = async (email: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), email);
  await user.click(screen.getByRole('button', { name: 'Send reset link' }));
};

describe('ForgotPasswordPage', () => {
  it('shows the same "check your inbox" message and sends the email', async () => {
    const { calls } = renderWithProviders(<ForgotPasswordPage />, {
      route: '/forgot-password',
      api: { 'POST /api/auth/forgot-password': { body: { message: 'If an account exists…' } } },
    });

    await submitEmail('someone@example.com');

    expect(await screen.findByText(/If an account exists for/)).toBeInTheDocument();
    expect(screen.getByText('someone@example.com')).toBeInTheDocument();
    expect(calls.body('POST /api/auth/forgot-password')).toEqual({ email: 'someone@example.com' });
  });

  it('asks the user to wait after too many attempts', async () => {
    renderWithProviders(<ForgotPasswordPage />, {
      route: '/forgot-password',
      api: { 'POST /api/auth/forgot-password': { status: 429, body: {} } },
    });

    await submitEmail('someone@example.com');

    expect(await screen.findByText(/Too many attempts/)).toBeInTheDocument();
  });
});
