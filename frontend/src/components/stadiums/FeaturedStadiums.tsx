import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, MapPin, Users, Shield } from 'lucide-react';
import { useFeaturedStadiums } from '../../hooks/useFeaturedStadiums';
import { formatCapacity } from '../../utils/formatCapacity';

// "Featured Stadiums" section at the top of the Stadium Guide hub (Phase 27, STAD-HUB-03).
// Shows the largest stadiums in the DB, so users have something to click
// before they pick a country and league.
// Mobile: a horizontal swipe row. Desktop: a 3-column grid.
// The whole section is hidden when there's nothing to show (no capacities seeded, or an error).
export const FeaturedStadiums: React.FC = () => {
  const { data, isLoading } = useFeaturedStadiums();
  const stadiums = data?.stadiums ?? [];

  if (!isLoading && stadiums.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center gap-2 mb-1">
        <Star className="w-5 h-5 text-green-700" />
        <h2 className="text-xl font-bold text-gray-900">Featured Stadiums</h2>
      </div>
      <p className="text-sm text-gray-500 mb-4">The biggest grounds in our guide.</p>

      {/* Loading skeletons — same sizes as the real cards so nothing jumps */}
      {isLoading && (
        <div className="flex gap-4 overflow-hidden md:grid md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="w-64 md:w-auto flex-shrink-0 bg-white rounded-2xl h-52 animate-pulse border border-gray-100" />
          ))}
        </div>
      )}

      {!isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          // Negative margin + padding lets the swipe row run to the screen edge on mobile
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 pb-2 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:overflow-visible"
        >
          {stadiums.map(stadium => (
            <Link
              key={stadium.id}
              to={`/stadiums/${stadium.id}`}
              className="group w-64 md:w-auto flex-shrink-0 snap-start"
            >
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden h-full hover:shadow-lg hover:border-green-300 transition-all duration-150">
                {/* Green band with the crest floating on its bottom edge — mirrors the stadium page hero */}
                <div
                  className="h-16"
                  style={{ background: 'linear-gradient(160deg, #14532d 0%, #166534 40%, #15803d 100%)' }}
                />
                <div className="px-5 pb-5 -mt-8">
                  <div className="w-16 h-16 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center mb-3">
                    {stadium.team?.logoUrl ? (
                      <img src={stadium.team.logoUrl} alt={stadium.team.name} className="w-11 h-11 object-contain" />
                    ) : (
                      <Shield className="w-7 h-7 text-gray-300" />
                    )}
                  </div>

                  <h3 className="font-bold text-gray-900 leading-snug group-hover:text-green-700 transition-colors">
                    {stadium.name}
                  </h3>
                  <div className="flex items-center gap-1.5 text-gray-500 text-sm mt-1">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{stadium.city}</span>
                  </div>

                  {/* Capacity is always set here — the endpoint only returns stadiums that have one */}
                  {stadium.capacity !== null && (
                    <span className="inline-flex items-center gap-1.5 mt-3 bg-green-50 text-green-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                      <Users className="w-3.5 h-3.5" />
                      {formatCapacity(stadium.capacity)} seats
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </motion.div>
      )}
    </section>
  );
};
