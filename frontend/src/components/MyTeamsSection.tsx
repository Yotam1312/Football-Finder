import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { TeamLogo } from './TeamLogo';
import type { FavoriteTeam } from '../types';

// MyTeamsSection — the "My Teams" card on the Profile page.
// Lists the teams the user saved with the ♥ button on a FanBase team page,
// each linking straight back to that team's FanBase.
export const MyTeamsSection: React.FC = () => {
  const { data: teams, isLoading, isError } = useQuery({
    queryKey: ['users', 'favorites'],
    queryFn: async (): Promise<FavoriteTeam[]> => {
      const res = await fetch('/api/users/favorites', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load favorites');
      const data = await res.json();
      return data.teams;
    },
    // Favorites change from another page (the team page) — always re-check when Profile opens
    staleTime: 0,
  });

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
      <h2 className="text-base font-semibold text-gray-700 mb-4">My Teams</h2>

      {isLoading && <div className="h-14 bg-gray-50 rounded-md animate-pulse" />}

      {isError && <p className="text-sm text-red-600">Could not load your teams.</p>}

      {teams && teams.length === 0 && (
        <p className="text-sm text-gray-500">
          You haven't saved any teams yet. Tap the ♥ on a team's{' '}
          <Link to="/fanbase" className="text-green-600 hover:underline">FanBase page</Link>{' '}
          to keep it here.
        </p>
      )}

      {teams && teams.length > 0 && (
        <ul className="divide-y divide-gray-100">
          {teams.map((team) => (
            <li key={team.id}>
              <Link
                to={`/fanbase/team/${team.id}`}
                className="flex items-center gap-3 py-2.5 hover:bg-gray-50 -mx-2 px-2 rounded-md transition-colors"
              >
                <TeamLogo team={team} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{team.name}</p>
                  {team.leagueName && (
                    <p className="text-xs text-gray-500">
                      {team.leagueName}{team.country ? ` · ${team.country}` : ''}
                    </p>
                  )}
                </div>
                <span className="ml-auto text-gray-300" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
