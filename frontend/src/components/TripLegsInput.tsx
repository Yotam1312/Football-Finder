import { X, Plus } from 'lucide-react';
import type { TripLeg } from '../types';

// Most legs allowed in one trip — matches MAX_TRIP_LEGS in the backend match controller
const MAX_TRIP_LEGS = 10;

// An empty leg — used when the user clicks "Add Game"
const EMPTY_LEG: TripLeg = { city: '', from: '', to: '' };

interface TripLegsInputProps {
  legs: TripLeg[];
  onChange: (legs: TripLeg[]) => void;
}

// Multi-Game search inputs (Phase 25) — one card per leg of the trip, each with a
// city and a date range. Users can add legs and remove any leg except the last one.
// The parent (HomePage) owns the legs state; this component only renders and edits it.
export const TripLegsInput: React.FC<TripLegsInputProps> = ({ legs, onChange }) => {
  // Update one field of one leg. We build a new array (not mutate) so React sees the change.
  const updateLeg = (index: number, field: keyof TripLeg, value: string) => {
    onChange(legs.map((leg, i) => (i === index ? { ...leg, [field]: value } : leg)));
  };

  const removeLeg = (index: number) => {
    onChange(legs.filter((_, i) => i !== index));
  };

  // New legs start empty, except the From date defaults to the previous leg's To date —
  // trips usually continue where the last stop ended.
  const addLeg = () => {
    const lastTo = legs[legs.length - 1]?.to ?? '';
    onChange([...legs, { ...EMPTY_LEG, from: lastTo }]);
  };

  const canRemove = legs.length > 1;
  const canAdd = legs.length < MAX_TRIP_LEGS;

  return (
    <div className="space-y-3">
      {legs.map((leg, index) => (
        <div key={index} className="border border-gray-200 rounded-xl p-3 md:p-4 space-y-3 bg-gray-50">
          {/* Leg header — "Game 1" label and a remove button */}
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-700">Game {index + 1}</p>
            {canRemove && (
              <button
                type="button"
                onClick={() => removeLeg(index)}
                className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded-md"
                aria-label={`Remove game ${index + 1}`}
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div>
            <label htmlFor={`leg-${index}-city`} className="block text-sm font-medium text-gray-700 mb-1">
              City
            </label>
            <input
              id={`leg-${index}-city`}
              type="text"
              value={leg.city}
              onChange={(e) => updateLeg(index, 'city', e.target.value)}
              placeholder="e.g. London, Munich, Madrid"
              className="w-full max-w-full border border-gray-300 rounded-lg px-3 py-3 text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          {/* Same date input styling as the single search — see HomePage for the iOS Safari note */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 min-w-0">
              <label htmlFor={`leg-${index}-from`} className="block text-sm font-medium text-gray-700 mb-1">
                From
              </label>
              <input
                id={`leg-${index}-from`}
                type="date"
                value={leg.from}
                onChange={(e) => updateLeg(index, 'from', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-3 text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                style={{ boxSizing: 'border-box', WebkitAppearance: 'none', appearance: 'none' }}
                required
              />
            </div>
            <div className="flex-1 min-w-0">
              <label htmlFor={`leg-${index}-to`} className="block text-sm font-medium text-gray-700 mb-1">
                To
              </label>
              {/* min={leg.from} stops the browser from accepting an end date before the start date */}
              <input
                id={`leg-${index}-to`}
                type="date"
                value={leg.to}
                min={leg.from || undefined}
                onChange={(e) => updateLeg(index, 'to', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-3 text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                style={{ boxSizing: 'border-box', WebkitAppearance: 'none', appearance: 'none' }}
                required
              />
            </div>
          </div>
        </div>
      ))}

      {/* Add Game — hidden once the trip reaches the maximum number of legs */}
      {canAdd ? (
        <button
          type="button"
          onClick={addLeg}
          className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-green-400 text-green-700 hover:bg-green-50 font-medium py-3 rounded-lg transition-colors min-h-[48px]"
        >
          <Plus size={18} />
          Add Game
        </button>
      ) : (
        <p className="text-sm text-gray-500 text-center">
          A trip can have up to {MAX_TRIP_LEGS} games.
        </p>
      )}
    </div>
  );
};
