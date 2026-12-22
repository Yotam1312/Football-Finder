import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';

// A child component that crashes while rendering when `crash` is true
const MaybeCrash = ({ crash }: { crash: boolean }) => {
  if (crash) throw new Error('Boom');
  return <p>Page content</p>;
};

describe('ErrorBoundary', () => {
  beforeEach(() => {
    // React and the boundary log the crash; keep the test output readable
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('shows the page normally when nothing crashes', () => {
    render(<ErrorBoundary resetKey="/a"><MaybeCrash crash={false} /></ErrorBoundary>);
    expect(screen.getByText('Page content')).toBeInTheDocument();
  });

  it('shows the friendly error screen when a page crashes', () => {
    render(<ErrorBoundary resetKey="/a"><MaybeCrash crash /></ErrorBoundary>);
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go Home' })).toHaveAttribute('href', '/');
  });

  it('clears the error when the user moves to another page (resetKey changes)', () => {
    const { rerender } = render(<ErrorBoundary resetKey="/a"><MaybeCrash crash /></ErrorBoundary>);
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    rerender(<ErrorBoundary resetKey="/b"><MaybeCrash crash={false} /></ErrorBoundary>);
    expect(screen.getByText('Page content')).toBeInTheDocument();
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  });

  it('suggests checking the connection when a page file failed to download', () => {
    const ChunkFail = () => { throw new Error('Failed to fetch dynamically imported module: /x.js'); };
    render(<ErrorBoundary resetKey="/a"><ChunkFail /></ErrorBoundary>);
    expect(screen.getByText(/check your connection/i)).toBeInTheDocument();
  });
});
