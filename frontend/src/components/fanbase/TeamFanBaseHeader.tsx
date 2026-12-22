import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Plus, MapPin, MessageSquare } from 'lucide-react';
import { TeamLogo } from '../TeamLogo';
import type { TeamWithPostCount } from '../../types';

interface TeamFanBaseHeaderProps {
  team: TeamWithPostCount | undefined;
  isLoading: boolean;
  // Heart button — only shown to Level 3 users (the parent decides)
  showFavorite: boolean;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  onAddTip: () => void;
}

// Team FanBase page header (Phase 28, FAN-01).
// Same layout as the stadium page hero: a green band with a white card floating over its
// bottom edge, and the team crest sitting half on / half off the top of the card.
export const TeamFanBaseHeader: React.FC<TeamFanBaseHeaderProps> = ({
  team, isLoading, showFavorite, isFavorited, onToggleFavorite, onAddTip,
}) => (
  <>
    {/* Green hero band — same gradient as the homepage and stadium pages */}
    <section
      className="px-4 pt-8 pb-24"
      style={{ background: 'linear-gradient(160deg, #14532d 0%, #166534 40%, #15803d 100%)' }}
    >
      <div className="max-w-3xl mx-auto">
        <Link
          to="/fanbase"
          className="inline-flex items-center gap-1 text-green-100 hover:text-white text-sm transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          FanBase Hub
        </Link>
      </div>
    </section>

    {/* Floating card — negative top margin pulls it up over the hero */}
    <div className="max-w-3xl mx-auto px-4 -mt-16 relative">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 px-6 pb-6 pt-14 text-center relative">
        {isLoading || !team ? (
          // Skeleton placeholder while team data loads
          <div className="animate-pulse flex flex-col items-center gap-3">
            <div className="absolute left-1/2 -translate-x-1/2 -top-12 w-24 h-24 rounded-full bg-gray-200" />
            <div className="h-7 bg-gray-200 rounded w-56" />
            <div className="h-4 bg-gray-200 rounded w-72" />
            <div className="h-12 bg-gray-200 rounded-xl w-40 mt-2" />
          </div>
        ) : (
          <>
            {/* Team crest — TeamLogo handles the "no logo" fallback (initials) */}
            <div className="absolute left-1/2 -translate-x-1/2 -top-12 w-24 h-24 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center">
              <TeamLogo team={team} size="lg" />
            </div>

            {/* Title + heart icon for Level 3 users */}
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
                {team.name} FanBase
              </h1>
              {/* p-2 gives a ~44px touch area around the 24px icon */}
              {showFavorite && (
                <button
                  onClick={onToggleFavorite}
                  className="text-2xl transition-colors p-2 -m-2"
                  title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                >
                  {isFavorited ? '❤️' : '🤍'}
                </button>
              )}
            </div>
            <p className="text-gray-500 text-sm mt-1">
              Community tips and experiences from fellow fans
            </p>

            {/* Post count + Stadium Guide link (only when the team has a known stadium) */}
            <div className="flex items-center justify-center flex-wrap gap-x-4 gap-y-1 text-sm mt-3">
              <span className="inline-flex items-center gap-1.5 text-gray-500">
                <MessageSquare className="w-4 h-4" />
                {team._count.posts} {team._count.posts === 1 ? 'post' : 'posts'}
              </span>
              {team.stadiumId != null && (
                <Link
                  to={`/stadiums/${team.stadiumId}`}
                  className="inline-flex items-center gap-1.5 text-green-700 hover:text-green-800 font-medium"
                >
                  <MapPin className="w-4 h-4" />
                  Stadium Guide
                </Link>
              )}
            </div>

            {/* Main call to action — guests get the sign-in prompt (handled by the parent) */}
            <button
              onClick={onAddTip}
              className="mt-5 inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors min-h-[48px] shadow-sm"
            >
              <Plus className="w-5 h-5" />
              Add Your Tip
            </button>
          </>
        )}
      </div>
    </div>
  </>
);
