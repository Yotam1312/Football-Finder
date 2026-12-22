import React from 'react';
import { Camera, MapPin, MessageSquarePlus } from 'lucide-react';

// One encouraging line per category — each is specific to what that pill shows.
const CATEGORY_MESSAGES: Record<string, string> = {
  'all':           'No community posts yet for this team.',
  'seat-tips':     'Know the best view in the ground? Share where to sit.',
  'pubs-food':     'Know a good pub or food spot near the ground?',
  'local-crowd':   'Share match-day advice about the local crowd and atmosphere.',
  'getting-there': 'Know a good way to get to the ground?',
  'im-going':      "Nobody's announced they're going yet. Are you?",
};

interface CategoryEmptyStateProps {
  activeTab: string;
  // Opens the post form (or the sign-in prompt for guests) — the parent decides which.
  // The active pill already pre-selects the post type in the form.
  onAddTip: () => void;
}

// Empty state shown when the selected category has no posts (Phase 28, FAN-04/05/06).
// "Where to Sit" and "Pubs & Food" get their own call-to-action; the rest share a generic one.
export const CategoryEmptyState: React.FC<CategoryEmptyStateProps> = ({ activeTab, onAddTip }) => {
  const message = CATEGORY_MESSAGES[activeTab] ?? CATEGORY_MESSAGES['all'];

  // Where to Sit — dashed photo placeholder inviting a seat photo
  if (activeTab === 'seat-tips') {
    return (
      <div className="border-2 border-dashed border-gray-300 rounded-2xl bg-white px-6 py-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-50 flex items-center justify-center">
          <Camera className="w-8 h-8 text-green-700" />
        </div>
        <p className="font-semibold text-gray-800">No posts in this category yet</p>
        <p className="text-gray-500 text-sm mt-1 mb-5">{message} A photo of your view helps other fans pick a seat.</p>
        <button
          onClick={onAddTip}
          className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-colors min-h-[44px]"
        >
          <Camera className="w-4 h-4" />
          Share Your Seat
        </button>
      </div>
    );
  }

  // Pubs & Food — recommend a place
  if (activeTab === 'pubs-food') {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm px-6 py-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-50 flex items-center justify-center">
          <MapPin className="w-8 h-8 text-green-700" />
        </div>
        <p className="font-semibold text-gray-800">No posts in this category yet</p>
        <p className="text-gray-500 text-sm mt-1 mb-5">{message}</p>
        <button
          onClick={onAddTip}
          className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-colors min-h-[44px]"
        >
          <MapPin className="w-4 h-4" />
          Recommend a Place
        </button>
      </div>
    );
  }

  // Every other category — generic message + button
  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm px-6 py-12 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-50 flex items-center justify-center">
        <MessageSquarePlus className="w-8 h-8 text-gray-400" />
      </div>
      <p className="font-semibold text-gray-800">No posts in this category yet</p>
      <p className="text-gray-500 text-sm mt-1">{message}</p>
      <p className="text-gray-500 text-sm mb-5">Be the first to share your experience!</p>
      <button
        onClick={onAddTip}
        className="inline-flex items-center gap-2 border border-green-600 text-green-700 hover:bg-green-50 font-medium px-5 py-2.5 rounded-xl text-sm transition-colors min-h-[44px]"
      >
        Add Your Tip
      </button>
    </div>
  );
};
