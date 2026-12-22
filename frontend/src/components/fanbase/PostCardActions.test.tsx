import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PostCardActions } from './PostCardActions';
import { renderWithProviders, FAN, AUTHOR } from '../../test/renderWithProviders';
import type { Post } from '../../types';

// A post written by AUTHOR (user id 1)
const POST: Post = {
  id: 5, teamId: 1, postType: 'GENERAL_TIP', title: 'Great pub', body: 'Go early', authorName: 'Author',
  photoUrl: null, seatSection: null, seatRow: null, seatNumber: null, seatRating: null,
  pubName: null, pubAddress: null, pubDistance: null, matchId: null,
  transportType: null, travelCost: null, travelTime: null,
  upvoteCount: 3, createdAt: new Date().toISOString(), userId: 1, authorEmail: 'author@example.com',
};

const renderActions = (options: Parameters<typeof renderWithProviders>[1]) =>
  renderWithProviders(
    <PostCardActions post={POST} teamId="1" postType={undefined} page={1} onEdit={vi.fn()} />,
    options
  );

describe('Reporting a post', () => {
  it('asks a guest to log in and sends nothing', async () => {
    const user = userEvent.setup();
    const { calls } = renderActions({ user: null });

    await user.click(screen.getByRole('button', { name: /report/i }));

    expect(screen.getByText('Log in to report')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(calls.count('POST /api/posts/5/report')).toBe(0);
  });

  it('does not offer Report on your own post', async () => {
    renderActions({ user: AUTHOR });
    // Wait until the signed-in author is known (Edit appears only for the author)
    expect(await screen.findByRole('button', { name: /edit/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /report/i })).not.toBeInTheDocument();
  });

  it('lets a fan pick a reason, add details and send the report', async () => {
    const user = userEvent.setup();
    const { calls } = renderActions({
      user: FAN,
      api: { 'POST /api/posts/5/report': { status: 201, body: { reported: true, hidden: false } } },
    });

    // The title changes once the signed-in fan is known
    await user.click(await screen.findByTitle('Report this post to the moderators'));
    expect(screen.getByRole('dialog', { name: 'Report this post' })).toBeInTheDocument();

    await user.click(screen.getByLabelText('Spam or advertising'));
    await user.type(screen.getByLabelText(/more details/i), 'Selling tickets');
    await user.click(screen.getByRole('button', { name: 'Send report' }));

    expect(await screen.findByText(/Reported — thanks/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(calls.body('POST /api/posts/5/report')).toEqual({ reason: 'Spam', details: 'Selling tickets' });
  });

  it('asks for a reason before sending', async () => {
    const user = userEvent.setup();
    const { calls } = renderActions({ user: FAN });

    await user.click(await screen.findByTitle('Report this post to the moderators'));
    await user.click(screen.getByRole('button', { name: 'Send report' }));

    expect(screen.getByText('Please choose a reason.')).toBeInTheDocument();
    expect(calls.count('POST /api/posts/5/report')).toBe(0);
  });

  it('treats "already reported" (409) as done', async () => {
    const user = userEvent.setup();
    renderActions({
      user: FAN,
      api: { 'POST /api/posts/5/report': { status: 409, body: { error: 'You have already reported this post' } } },
    });

    await user.click(await screen.findByTitle('Report this post to the moderators'));
    await user.click(screen.getByLabelText('Offensive or abusive'));
    await user.click(screen.getByRole('button', { name: 'Send report' }));

    expect(await screen.findByText(/Reported — thanks/)).toBeInTheDocument();
  });
});
