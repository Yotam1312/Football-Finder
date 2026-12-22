import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useDocumentTitle } from './useDocumentTitle';

describe('useDocumentTitle', () => {
  it('puts the page name before the site name', () => {
    renderHook(() => useDocumentTitle('Arsenal'));
    expect(document.title).toBe('Arsenal | Football Finder');
  });

  it('shows only the site name when there is no page name yet', () => {
    renderHook(() => useDocumentTitle(null));
    expect(document.title).toBe('Football Finder');
  });

  it('updates the title when the page name changes', () => {
    const { rerender } = renderHook(({ title }) => useDocumentTitle(title), {
      initialProps: { title: 'Loading' as string | null },
    });
    rerender({ title: 'Emirates Stadium' });
    expect(document.title).toBe('Emirates Stadium | Football Finder');
  });
});
