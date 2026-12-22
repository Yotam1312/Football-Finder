// Formats a stadium capacity for display, e.g. 60704 → "60,704".
// Used by the Stadium Guide cards, Featured Stadiums, and the stadium page hero.
export function formatCapacity(capacity: number): string {
  return capacity.toLocaleString('en-GB');
}
