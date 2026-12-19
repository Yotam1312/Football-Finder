import React from 'react';

// Empty state shown inside a stadium page tab when its data hasn't been added yet.
// Keeps the tab from looking broken or blank (STAD-DETAIL-08).
interface TabEmptyStateProps {
  icon: React.ReactNode;
  message: string;
}

export const TabEmptyState: React.FC<TabEmptyStateProps> = ({ icon, message }) => (
  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-10 text-center">
    <div className="text-gray-300 flex justify-center mb-3">{icon}</div>
    <p className="text-gray-500 text-sm">{message}</p>
    <p className="text-gray-400 text-xs mt-1">Check back soon — we're adding details for more stadiums.</p>
  </div>
);
