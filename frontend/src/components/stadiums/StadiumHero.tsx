import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, MapPin, Navigation, Shield, Users } from 'lucide-react';
import { formatCapacity } from '../../utils/formatCapacity';

interface StadiumHeroProps {
  name: string;
  city: string;
  capacity: number | null;
  mapsUrl: string;
  primaryTeam: { id: number; name: string; logoUrl: string | null } | null;
}

// Stadium page header (Phase 26, STAD-DETAIL-01).
// A green hero band with a white "identity card" floating over its bottom edge.
// The team crest sits half on and half off the top of the card.
export const StadiumHero: React.FC<StadiumHeroProps> = ({ name, city, capacity, mapsUrl, primaryTeam }) => (
  <>
    {/* Green hero band — same gradient as the homepage hero */}
    <section
      className="px-4 pt-8 pb-24"
      style={{ background: 'linear-gradient(160deg, #14532d 0%, #166534 40%, #15803d 100%)' }}
    >
      <div className="max-w-4xl mx-auto">
        <Link
          to="/stadiums"
          className="inline-flex items-center gap-1 text-green-100 hover:text-white text-sm transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Stadium Guide
        </Link>
      </div>
    </section>

    {/* Floating identity card — negative top margin pulls it up over the hero */}
    <div className="max-w-4xl mx-auto px-4 -mt-16 relative">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 px-6 pb-6 pt-14 text-center relative">
        {/* Team crest — positioned half above the card's top edge */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-12 w-24 h-24 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center">
          {primaryTeam?.logoUrl ? (
            <img src={primaryTeam.logoUrl} alt={primaryTeam.name} className="w-16 h-16 object-contain" />
          ) : (
            // No team (e.g. a neutral venue) — show a generic shield icon instead
            <Shield className="w-10 h-10 text-gray-300" />
          )}
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">{name}</h1>
        <div className="flex items-center justify-center gap-1.5 text-gray-500 text-sm mt-1">
          <MapPin className="w-4 h-4" />
          <span>{city}</span>
          {/* Capacity (Phase 27) — left out until seeded */}
          {capacity !== null && (
            <>
              <span className="text-gray-300">·</span>
              <Users className="w-4 h-4" />
              <span>{formatCapacity(capacity)} seats</span>
            </>
          )}
        </div>
        {primaryTeam && (
          <Link
            to={`/fanbase/team/${primaryTeam.id}`}
            className="inline-block text-green-700 hover:text-green-800 text-sm font-medium mt-1"
          >
            Home of {primaryTeam.name}
          </Link>
        )}

        <div className="mt-4">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-colors min-h-[44px]"
          >
            <Navigation className="w-4 h-4" />
            Get Directions
          </a>
        </div>
      </div>
    </div>
  </>
);
