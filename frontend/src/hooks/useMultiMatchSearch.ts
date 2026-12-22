import { useQuery } from '@tanstack/react-query';
import type { TripLeg, TripLegResult } from '../types';

// Fetches a Multi-Game trip search — one result group per leg (Phase 25).
// The legs are sent as repeated query params, in order:
//   ?city=london&from=...&to=...&city=madrid&from=...&to=...
// enabled: only fires when every leg has a city and both dates.
export const useMultiMatchSearch = (legs: TripLeg[]) => {
  return useQuery({
    queryKey: ['multi-matches', legs],
    queryFn: async () => {
      const params = new URLSearchParams();
      for (const leg of legs) {
        params.append('city', leg.city);
        params.append('from', leg.from);
        params.append('to', leg.to);
      }
      const res = await fetch(`/api/matches/multi-search?${params}`);
      if (!res.ok) throw new Error('Failed to fetch matches');
      return res.json() as Promise<{ legs: TripLegResult[]; total: number }>;
    },
    enabled: legs.length > 0 && legs.every(leg => leg.city && leg.from && leg.to),
  });
};
