import React from 'react';
import { ShieldCheck, Briefcase, Ban, Check, X, AlertTriangle } from 'lucide-react';
import type { StadiumRules } from '../../types';
import { SectionCard } from './SectionCard';
import { TabEmptyState } from './TabEmptyState';

interface StadiumRulesTabProps {
  rules: StadiumRules | null;
}

// Stadium Rules tab (Phase 26, STAD-DETAIL-06).
// Bag policy as a ✓ / ✗ checklist, prohibited items as a multi-column ✗ list,
// and important policies under a red-tinted alert header.
export const StadiumRulesTab: React.FC<StadiumRulesTabProps> = ({ rules }) => {
  const bagPolicy = rules?.bagPolicy ?? [];
  const prohibited = rules?.prohibitedItems ?? [];
  const policies = rules?.importantPolicies ?? [];

  if (bagPolicy.length === 0 && prohibited.length === 0 && policies.length === 0) {
    return (
      <TabEmptyState
        icon={<ShieldCheck className="w-10 h-10" />}
        message="The stadium rules for this ground haven't been added yet."
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Important policies — first, because they affect getting in at all */}
      {policies.length > 0 && (
        <div className="rounded-xl border border-red-200 overflow-hidden">
          <div className="bg-red-50 border-b border-red-200 px-6 py-3 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h2 className="text-base font-bold text-red-800">Important Policies</h2>
          </div>
          <ul className="bg-white px-6 py-4 space-y-2 list-disc list-inside">
            {policies.map((policy, i) => (
              <li key={i} className="text-sm text-gray-700">{policy}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Bag policy checklist */}
        {bagPolicy.length > 0 && (
          <div className={prohibited.length > 0 ? '' : 'md:col-span-3'}>
            <SectionCard icon={<Briefcase className="w-5 h-5" />} title="Bag Policy">
              <ul className="space-y-3">
                {bagPolicy.map((entry, i) => (
                  <li key={i} className="flex items-center gap-3">
                    {entry.allowed ? (
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center" aria-label="Allowed">
                        <Check className="w-4 h-4" />
                      </span>
                    ) : (
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center" aria-label="Not allowed">
                        <X className="w-4 h-4" />
                      </span>
                    )}
                    <span className="text-sm text-gray-700">{entry.item}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>
        )}

        {/* Prohibited items — multi-column list */}
        {prohibited.length > 0 && (
          <div className={bagPolicy.length > 0 ? 'md:col-span-2' : 'md:col-span-3'}>
            <SectionCard icon={<Ban className="w-5 h-5" />} title="Prohibited Items">
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                {prohibited.map((item, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <X className="w-4 h-4 text-red-500 flex-shrink-0" aria-hidden="true" />
                    <span className="text-sm text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>
        )}
      </div>
    </div>
  );
};
