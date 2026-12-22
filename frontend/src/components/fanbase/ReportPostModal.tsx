import React, { useState } from 'react';

interface ReportPostModalProps {
  postId: number;
  onClose: () => void;
  // Called after the report was saved. hidden = true when the post just left the feed.
  onReported: (hidden: boolean) => void;
}

// The reasons a user can choose — must match VALID_REPORT_REASONS in posts.controller.ts
const REASONS = [
  { value: 'Spam', label: 'Spam or advertising' },
  { value: 'Offensive', label: 'Offensive or abusive' },
  { value: 'Misleading', label: 'Wrong or misleading information' },
  { value: 'Other', label: 'Something else' },
];

// ReportPostModal — lets a signed-in user report a post to the moderators.
// Sends POST /api/posts/:postId/report with { reason, details }.
export const ReportPostModal: React.FC<ReportPostModalProps> = ({ postId, onClose, onReported }) => {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      setError('Please choose a reason.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${postId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason, details: details.trim() || undefined }),
      });

      if (res.ok) {
        const data: { hidden: boolean } = await res.json();
        onReported(data.hidden);
        return;
      }

      if (res.status === 409) {
        // Already reported earlier — treat as done
        onReported(false);
        return;
      }

      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Could not send the report. Please try again.');
    } catch {
      setError('Could not send the report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    // Backdrop — clicking outside the card closes the modal
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-post-title"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="report-post-title" className="text-lg font-bold text-gray-900">Report this post</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none" aria-label="Close">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-sm text-gray-600 mb-2">What's wrong with it?</legend>
            {REASONS.map((r) => (
              <label key={r.value} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="radio"
                  name="reason"
                  value={r.value}
                  checked={reason === r.value}
                  onChange={() => setReason(r.value)}
                  className="accent-green-600"
                />
                {r.label}
              </label>
            ))}
          </fieldset>

          <div>
            <label htmlFor="report-details" className="block text-sm text-gray-600 mb-1">
              More details <span className="text-gray-400">(optional)</span>
            </label>
            <textarea
              id="report-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={500}
              rows={3}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-red-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-60"
          >
            {isSubmitting ? 'Sending...' : 'Send report'}
          </button>
        </form>
      </div>
    </div>
  );
};
