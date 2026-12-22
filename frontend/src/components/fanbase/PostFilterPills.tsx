import React from 'react';

// Pill configuration — single source of truth so no magic strings are scattered around.
// The slugs stay the same as the old tab bar, so existing ?tab= links keep working.
// Getting There is kept as a pill alongside the new categories (FAN-08).
const PILLS = [
  { slug: 'all',           label: 'All' },
  { slug: 'seat-tips',     label: 'Where to Sit' },
  { slug: 'local-crowd',   label: 'Local Crowd' },
  { slug: 'pubs-food',     label: 'Pubs & Food' },
  { slug: 'im-going',      label: "I'm Going" },
  { slug: 'getting-there', label: 'Getting There' },
];

interface PostFilterPillsProps {
  activeTab: string;
  onTabChange: (slug: string) => void;
}

// Horizontal, scrollable filter pills for the team FanBase feed (Phase 28, FAN-02/03).
// On narrow screens the row scrolls sideways instead of wrapping.
export const PostFilterPills: React.FC<PostFilterPillsProps> = ({ activeTab, onTabChange }) => (
  // Negative margin + padding lets the row scroll to the screen edge on mobile
  <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1 mb-6" role="tablist">
    {PILLS.map(pill => {
      const isActive = activeTab === pill.slug;
      return (
        <button
          key={pill.slug}
          role="tab"
          aria-selected={isActive}
          onClick={() => onTabChange(pill.slug)}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition-colors min-h-[40px] ${
            isActive
              ? 'bg-green-600 border-green-600 text-white shadow-sm'
              : 'bg-white border-gray-200 text-gray-600 hover:border-green-300 hover:text-green-700'
          }`}
        >
          {pill.label}
        </button>
      );
    })}
  </div>
);
