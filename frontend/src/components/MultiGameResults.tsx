import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMultiMatchSearch } from '../hooks/useMultiMatchSearch';
import { MatchCard } from './MatchCard';
import { SkeletonMatchCard } from './SkeletonMatchCard';
import type { TripLeg } from '../types';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

// Stagger container — children animate in 80ms apart (same as the single results list)
const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.08 } },
};

// "newcastle upon tyne" -> "Newcastle Upon Tyne" — section titles look nicer capitalized
function toTitleCase(text: string): string {
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

// Multi-Game search results (Phase 25) — one section per leg of the trip, in trip order.
// Reads the legs from the URL: ?mode=multi&city=a&from=..&to=..&city=b&from=..&to=..
// Each section has its own match list, or its own "No matches found" message.
export const MultiGameResults: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // getAll returns the repeated params in order — the 1st city goes with the 1st from/to
  const cities = searchParams.getAll('city');
  const froms  = searchParams.getAll('from');
  const tos    = searchParams.getAll('to');
  const legs: TripLeg[] = cities.map((city, i) => ({ city, from: froms[i] ?? '', to: tos[i] ?? '' }));

  const { data, isLoading, isError } = useMultiMatchSearch(legs);

  const cityCount = legs.length;
  useDocumentTitle(cities.length ? `Trip: ${cities.join(' → ')}` : 'Trip Search');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="min-h-screen pb-20 md:pb-0"
      style={{ backgroundColor: '#FAFAFA' }}
    >
      {/* Sticky search summary bar — same position and style as the single results page */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-10 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <p className="text-gray-700 font-medium">
            {isLoading
              ? 'Searching...'
              : `Your trip: ${cityCount} stop${cityCount !== 1 ? 's' : ''} · ${data?.total ?? 0} match${(data?.total ?? 0) !== 1 ? 'es' : ''}`}
          </p>
          <button
            onClick={() => navigate('/')}
            className="text-green-600 hover:text-green-700 text-sm font-medium min-h-[48px] flex items-center"
          >
            &larr; New Search
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Your Football Trip</h1>

        {/* Broken or empty URL — nothing to search for */}
        {legs.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg mb-6">There is no trip to show.</p>
            <button
              onClick={() => navigate('/')}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors min-h-[48px]"
            >
              Plan a Trip
            </button>
          </div>
        )}

        {/* Loading state — a heading placeholder and two skeleton cards per leg */}
        {isLoading && (
          <div className="space-y-10">
            {legs.map((_, i) => (
              <div key={i} className="space-y-4">
                <div className="h-7 w-48 bg-gray-200 rounded animate-pulse" />
                <SkeletonMatchCard />
                <SkeletonMatchCard />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">Something went wrong. Please try again.</p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors min-h-[48px]"
            >
              Back to Search
            </button>
          </div>
        )}

        {/* One section per leg, in trip order */}
        {data && (
          <div className="space-y-10">
            {data.legs.map((leg, index) => (
              <section key={index} aria-labelledby={`leg-${index}-title`}>
                {/* Section header — numbered stop, "London — 3 matches", and the dates */}
                <div className="flex items-start gap-3 mb-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 text-white text-sm font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <div>
                    <h2 id={`leg-${index}-title`} className="text-xl font-bold text-gray-800">
                      {toTitleCase(leg.city)} &mdash; {leg.total} match{leg.total !== 1 ? 'es' : ''}
                    </h2>
                    <p className="text-gray-400 text-sm">
                      {leg.from} &ndash; {leg.to}
                    </p>
                  </div>
                </div>

                {leg.total > 0 ? (
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-4"
                  >
                    {leg.matches.map((match) => (
                      <MatchCard key={match.id} match={match} />
                    ))}
                  </motion.div>
                ) : (
                  // Empty state scoped to this leg only — the rest of the trip still shows
                  <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
                    <p className="text-gray-500 mb-1">
                      No matches found in {toTitleCase(leg.city)} for these dates.
                    </p>
                    <p className="text-gray-400 text-sm">
                      Try a wider date range, or check the city name spelling.
                    </p>
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
