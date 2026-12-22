import React from 'react';
import { TrainFront, CalendarClock, UtensilsCrossed, ShieldCheck } from 'lucide-react';

// The four stadium page tabs (Phase 26, STAD-DETAIL-02).
// `id` is the URL slug used in ?tab=, so links can open a specific tab.
export type StadiumTabId = 'transport' | 'matchday' | 'food' | 'rules';

const TABS: { id: StadiumTabId; label: string; icon: React.ReactNode }[] = [
  { id: 'transport', label: 'Transport',      icon: <TrainFront className="w-4 h-4" /> },
  { id: 'matchday',  label: 'Matchday Guide', icon: <CalendarClock className="w-4 h-4" /> },
  { id: 'food',      label: 'Food & Drink',   icon: <UtensilsCrossed className="w-4 h-4" /> },
  { id: 'rules',     label: 'Stadium Rules',  icon: <ShieldCheck className="w-4 h-4" /> },
];

interface StadiumTabBarProps {
  activeTab: StadiumTabId;
  onChange: (tab: StadiumTabId) => void;
}

// Horizontal tab bar with line-art icons. Scrolls sideways on narrow phones
// instead of wrapping, so the tabs always stay on one line.
export const StadiumTabBar: React.FC<StadiumTabBarProps> = ({ activeTab, onChange }) => (
  <div className="border-b border-gray-200 overflow-x-auto" role="tablist" aria-label="Stadium information">
    <div className="flex min-w-max">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px min-h-[48px] transition-colors ${
            activeTab === tab.id
              ? 'border-green-600 text-green-700'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  </div>
);
