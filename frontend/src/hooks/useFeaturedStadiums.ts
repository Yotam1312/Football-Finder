import { useQuery } from '@tanstack/react-query';
import type { StadiumBrowseResult } from '../types';

// Fetches the largest stadiums for the "Featured Stadiums" section on the Stadium Guide hub.
// Returns an empty list until stadium capacities are seeded.
export const useFeaturedStadiums = () => {
  return useQuery({
    queryKey: ['stadiums', 'featured'],
    queryFn: async () => {
      const res = await fetch('/api/stadiums/featured');
      if (!res.ok) throw new Error('Failed to fetch featured stadiums');
      return res.json() as Promise<{ stadiums: StadiumBrowseResult[] }>;
    },
    staleTime: 10 * 60 * 1000, // Capacities rarely change — cache for 10 minutes
  });
};
