import React from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import type { StadiumDetail } from '../types';
import { StadiumHero } from '../components/stadiums/StadiumHero';
import { StadiumTabBar, type StadiumTabId } from '../components/stadiums/StadiumTabBar';
import { TransportTab } from '../components/stadiums/TransportTab';
import { MatchdayGuideTab } from '../components/stadiums/MatchdayGuideTab';
import { FoodAndDrinkTab } from '../components/stadiums/FoodAndDrinkTab';
import { StadiumRulesTab } from '../components/stadiums/StadiumRulesTab';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

// Valid ?tab= values — anything else falls back to the Transport tab
const TAB_IDS: StadiumTabId[] = ['transport', 'matchday', 'food', 'rules'];

// Stadium Detail page (/stadiums/:stadiumId) — redesigned in Phase 26.
// Green hero with a floating identity card, then 4 tabs:
// Transport, Matchday Guide, Food & Drink, Stadium Rules.
// The active tab lives in the URL (?tab=food) so a specific tab can be linked to.
export const StadiumDetailPage: React.FC = () => {
  const { stadiumId } = useParams<{ stadiumId: string }>();
  const id = parseInt(stadiumId ?? '', 10);

  // Read the active tab from the URL — same pattern as the FanBase team page tabs
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab') as StadiumTabId | null;
  const activeTab: StadiumTabId = tabParam && TAB_IDS.includes(tabParam) ? tabParam : 'transport';

  // replace: true so switching tabs doesn't fill the browser's back-button history
  const handleTabChange = (tab: StadiumTabId) => {
    setSearchParams({ tab }, { replace: true });
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['stadium', id],
    queryFn: async () => {
      const res = await fetch(`/api/stadiums/${id}`);
      if (!res.ok) throw new Error('Failed to fetch stadium');
      return res.json() as Promise<{ stadium: StadiumDetail }>;
    },
    enabled: !isNaN(id),
  });
  useDocumentTitle(data?.stadium.name ?? 'Stadium Guide');

  // ── Loading state — green hero band + card + content placeholders ──
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="h-36 bg-green-800 animate-pulse" />
        <div className="max-w-4xl mx-auto px-4 -mt-16 space-y-4">
          <div className="bg-white rounded-2xl h-44 animate-pulse shadow-lg" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl h-32 animate-pulse border border-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  // ── Error state ────────────────────────────
  if (isError || !data?.stadium) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">
        <MapPin className="w-12 h-12 text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-700 mb-2">Stadium not found</h2>
        <p className="text-gray-500 text-sm mb-6">We couldn't load this stadium's guide.</p>
        <Link to="/stadiums" className="text-green-700 font-medium hover:underline">
          ← Back to Stadium Guide
        </Link>
      </div>
    );
  }

  const { stadium } = data;
  const { name, city, capacity, googleMapsUrl, primaryTeam } = stadium;

  // Build a Google Maps fallback URL if the DB doesn't have one
  const mapsUrl = googleMapsUrl ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${city}`)}`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="min-h-screen bg-gray-100 pb-20 md:pb-0"
    >
      <StadiumHero name={name} city={city} capacity={capacity} mapsUrl={mapsUrl} primaryTeam={primaryTeam} />

      <div className="max-w-4xl mx-auto px-4 pt-6 pb-10">
        <StadiumTabBar activeTab={activeTab} onChange={handleTabChange} />

        {/* Active tab content */}
        <div className="pt-6" role="tabpanel">
          {activeTab === 'transport' && <TransportTab stadium={stadium} mapsUrl={mapsUrl} />}
          {activeTab === 'matchday'  && <MatchdayGuideTab guide={stadium.matchdayGuide} />}
          {activeTab === 'food'      && <FoodAndDrinkTab foodAndDrink={stadium.foodAndDrink} stadiumName={name} city={city} />}
          {activeTab === 'rules'     && <StadiumRulesTab rules={stadium.stadiumRules} />}
        </div>
      </div>
    </motion.div>
  );
};
