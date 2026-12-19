import React from 'react';
import { CalendarClock, Lightbulb } from 'lucide-react';
import type { MatchdayGuide } from '../../types';
import { SectionCard } from './SectionCard';
import { TabEmptyState } from './TabEmptyState';

interface MatchdayGuideTabProps {
  guide: MatchdayGuide | null;
}

// Matchday Guide tab (Phase 26, STAD-DETAIL-04).
// Left: a vertical arrival timeline relative to kick-off (-3h, -2h, 0h...).
// Right: pro-tip cards. Stacks into one column on mobile.
export const MatchdayGuideTab: React.FC<MatchdayGuideTabProps> = ({ guide }) => {
  const timeline = guide?.timeline ?? [];
  const proTips = guide?.proTips ?? [];

  if (timeline.length === 0 && proTips.length === 0) {
    return (
      <TabEmptyState
        icon={<CalendarClock className="w-10 h-10" />}
        message="The matchday guide for this stadium hasn't been added yet."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {/* Arrival timeline — takes 2 of 3 columns on desktop */}
      {timeline.length > 0 && (
        <div className={proTips.length > 0 ? 'md:col-span-2' : 'md:col-span-3'}>
          <SectionCard icon={<CalendarClock className="w-5 h-5" />} title="Matchday Timeline">
            <ol className="relative">
              {timeline.map((step, i) => (
                <li key={i} className="flex gap-4 pb-6 last:pb-0 relative">
                  {/* Vertical connecting line — hidden after the last step */}
                  {i < timeline.length - 1 && (
                    <span className="absolute left-[27px] top-10 bottom-0 w-0.5 bg-green-100" aria-hidden="true" />
                  )}
                  {/* Time badge, e.g. "-2h" */}
                  <span className="flex-shrink-0 w-14 h-10 rounded-full bg-green-600 text-white text-sm font-bold flex items-center justify-center relative">
                    {step.time}
                  </span>
                  <div className="pt-1.5">
                    <p className="text-sm font-semibold text-gray-800">{step.title}</p>
                    <p className="text-sm text-gray-600 leading-relaxed mt-0.5">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </SectionCard>
        </div>
      )}

      {/* Pro-tip cards — stacked in the right column */}
      {proTips.length > 0 && (
        <div className={`space-y-4 ${timeline.length > 0 ? '' : 'md:col-span-3'}`}>
          {proTips.map((tip, i) => (
            <div key={i} className="bg-green-50 border border-green-100 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-5 h-5 text-green-700" />
                <h3 className="text-sm font-bold text-green-900">{tip.title}</h3>
              </div>
              <p className="text-sm text-green-800 leading-relaxed">{tip.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
