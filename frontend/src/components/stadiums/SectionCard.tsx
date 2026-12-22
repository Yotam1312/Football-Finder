import React from 'react';

// Shared section card wrapper — keeps all stadium page sections visually consistent.
// Used by every tab on the Stadium Detail page.
interface SectionCardProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({ icon, title, children }) => (
  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
    <div className="flex items-center gap-2 mb-4">
      <span className="text-green-700">{icon}</span>
      <h2 className="text-base font-bold text-gray-800">{title}</h2>
    </div>
    {children}
  </div>
);
