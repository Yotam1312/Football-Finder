import React from 'react';
import {
  UtensilsCrossed, Beer, Popcorn, Salad, Coffee, MapPin, ExternalLink, Store,
} from 'lucide-react';
import type { FoodAndDrink, FoodCategory } from '../../types';
import { SectionCard } from './SectionCard';
import { TabEmptyState } from './TabEmptyState';

// Icon shown next to each inside-stadium option, by food category
const CATEGORY_ICONS: Record<FoodCategory, React.ReactNode> = {
  food:       <UtensilsCrossed className="w-5 h-5" />,
  drinks:     <Beer className="w-5 h-5" />,
  snacks:     <Popcorn className="w-5 h-5" />,
  vegetarian: <Salad className="w-5 h-5" />,
  coffee:     <Coffee className="w-5 h-5" />,
};

interface FoodAndDrinkTabProps {
  foodAndDrink: FoodAndDrink | null;
  stadiumName: string;
  city: string;
}

// Food & Drink tab (Phase 26, STAD-DETAIL-05).
// Two columns: what you can get inside the stadium, and recommended places nearby.
// The "Find Nearby Pubs" button opens a Google Maps search, so it works for every
// stadium — even ones with no food data yet.
export const FoodAndDrinkTab: React.FC<FoodAndDrinkTabProps> = ({ foodAndDrink, stadiumName, city }) => {
  const inside = foodAndDrink?.insideStadium ?? [];
  const nearby = foodAndDrink?.nearby ?? [];

  const pubsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`pubs near ${stadiumName}, ${city}`)}`;

  const findPubsButton = (
    <a
      href={pubsSearchUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-3 rounded-lg text-sm transition-colors min-h-[48px]"
    >
      <MapPin className="w-4 h-4" />
      Find Nearby Pubs
      <ExternalLink className="w-3.5 h-3.5" />
    </a>
  );

  if (inside.length === 0 && nearby.length === 0) {
    return (
      <div className="space-y-4">
        <TabEmptyState
          icon={<UtensilsCrossed className="w-10 h-10" />}
          message="Food and drink details for this stadium haven't been added yet."
        />
        {/* Still useful without data — a live map search for pubs */}
        <div className="text-center">{findPubsButton}</div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Inside the stadium */}
        <SectionCard icon={<UtensilsCrossed className="w-5 h-5" />} title="Inside the Stadium">
          {inside.length > 0 ? (
            <ul className="space-y-4">
              {inside.map((option, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-10 h-10 rounded-full bg-green-50 text-green-700 flex items-center justify-center">
                    {CATEGORY_ICONS[option.category] ?? CATEGORY_ICONS.food}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-800">{option.name}</p>
                      {option.price && <p className="text-sm text-gray-500 whitespace-nowrap">{option.price}</p>}
                    </div>
                    {option.description && (
                      <p className="text-sm text-gray-600 leading-relaxed">{option.description}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">No inside-stadium options added yet.</p>
          )}
        </SectionCard>

        {/* Local recommendations */}
        <SectionCard icon={<Store className="w-5 h-5" />} title="Local Recommendations">
          {nearby.length > 0 ? (
            <ul className="space-y-4">
              {nearby.map((place, i) => (
                <li key={i} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-gray-800">{place.name}</p>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full whitespace-nowrap">
                      {place.type}
                    </span>
                  </div>
                  {place.description && (
                    <p className="text-sm text-gray-600 leading-relaxed mt-0.5">{place.description}</p>
                  )}
                  {place.distance && (
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {place.distance}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">No local recommendations added yet.</p>
          )}
        </SectionCard>
      </div>

      <div className="text-center">{findPubsButton}</div>
    </div>
  );
};
