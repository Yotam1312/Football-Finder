import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Users, Shield } from 'lucide-react';
import type { StadiumBrowseResult } from '../../types';
import { formatCapacity } from '../../utils/formatCapacity';

interface StadiumCardProps {
  stadium: StadiumBrowseResult;
}

// A single card in the Stadium Guide browse grid (redesigned in Phase 27, STAD-HUB-02).
// Shows the home team crest, stadium name, city, and capacity.
// Capacity is left out when it hasn't been seeded yet (null).
// Clicking navigates to the full stadium detail page.
export const StadiumCard: React.FC<StadiumCardProps> = ({ stadium }) => {
  return (
    <Link to={`/stadiums/${stadium.id}`} className="block group">
      <div className="bg-white rounded-xl border border-gray-200 p-5 h-full flex flex-col hover:shadow-md hover:border-green-300 transition-all duration-150">
        {/* Team crest + team name */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0">
            {stadium.team?.logoUrl ? (
              <img
                src={stadium.team.logoUrl}
                alt={stadium.team.name}
                className="w-9 h-9 object-contain"
              />
            ) : (
              // No team found — generic shield, same fallback as the stadium page hero
              <Shield className="w-6 h-6 text-gray-300" />
            )}
          </div>
          <span className="text-sm text-gray-500 font-medium leading-tight">
            {stadium.team?.name ?? 'Unknown team'}
          </span>
        </div>

        {/* Stadium name */}
        <h3 className="font-bold text-gray-900 text-base leading-snug mb-2 group-hover:text-green-700 transition-colors">
          {stadium.name}
        </h3>

        {/* City + capacity */}
        <div className="space-y-1 text-gray-500 text-sm">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{stadium.city}</span>
          </div>
          {stadium.capacity !== null && (
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{formatCapacity(stadium.capacity)} seats</span>
            </div>
          )}
        </div>

        {/* Subtle CTA — mt-auto keeps it at the bottom so cards in a row line up */}
        <p className="mt-auto pt-4 text-sm font-medium text-green-700 group-hover:text-green-800 transition-colors">
          Explore &rarr;
        </p>
      </div>
    </Link>
  );
};
