import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatRelativeTime } from '../utils/formatDate';
import type { ReportedPost } from '../types';

const REPORTS_QUERY_KEY = ['admin', 'reports'];

// Readable names for the post types shown on each card
const POST_TYPE_LABELS: Record<string, string> = {
  GENERAL_TIP: 'Local Crowd',
  SEAT_TIP: 'Where to Sit',
  PUB_RECOMMENDATION: 'Pubs & Food',
  IM_GOING: "I'm Going",
  GETTING_THERE: 'Getting There',
};

// AdminPage (/admin) — the moderation queue.
// Lists every reported post, most-reported first. For each one the admin can:
//   Keep   — the post is fine: clear its reports and show it again
//   Remove — the post breaks the rules: delete it permanently
//
// Who is an admin? Anyone signed in whose email is in ADMIN_EMAILS in backend/.env.
// The backend checks this on every request — hiding the page here is only for convenience.
export const AdminPage: React.FC = () => {
  useDocumentTitle('Moderation');
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen bg-gray-50" />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 pb-20 md:pb-0">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Admins only</h1>
          <p className="text-gray-600 mb-6">This page is for Football Finder moderators.</p>
          <Link to="/" className="text-green-600 hover:underline">Back to home</Link>
        </div>
      </div>
    );
  }

  return <ModerationQueue />;
};

// ModerationQueue — split out so its hooks only run for admins (no early returns before hooks)
const ModerationQueue: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: posts, isLoading, isError } = useQuery({
    queryKey: REPORTS_QUERY_KEY,
    queryFn: async (): Promise<ReportedPost[]> => {
      const res = await fetch('/api/admin/reports', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load reports');
      const data = await res.json();
      return data.posts;
    },
    // Moderation needs fresh data — don't reuse the app-wide 5 minute cache
    staleTime: 0,
  });

  // One mutation for both actions. On success, reload the queue and any FanBase feeds
  // (a kept post reappears there; a removed one disappears).
  const moderate = useMutation({
    mutationFn: async ({ postId, action }: { postId: number; action: 'keep' | 'remove' }) => {
      const res = await fetch(
        action === 'keep' ? `/api/admin/reports/${postId}/keep` : `/api/admin/reports/${postId}`,
        { method: action === 'keep' ? 'POST' : 'DELETE', credentials: 'include' }
      );
      if (!res.ok) throw new Error('Moderation action failed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['fanbase', 'posts'] });
    },
  });

  const handleRemove = (post: ReportedPost) => {
    if (!window.confirm(`Delete "${post.title}" permanently? This cannot be undone.`)) return;
    moderate.mutate({ postId: post.id, action: 'remove' });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="min-h-screen bg-gray-50 pb-20 md:pb-0"
    >
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Moderation</h1>
        <p className="text-sm text-gray-500 mb-6">
          Posts reported by fans. A post is hidden from FanBase automatically after 3 reports.
        </p>

        {moderate.isError && (
          <p className="text-sm text-red-600 mb-4">That action failed. Please try again.</p>
        )}

        {isLoading && (
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm h-40 animate-pulse" />
            ))}
          </div>
        )}

        {isError && <p className="text-sm text-red-600">Could not load reports. Please refresh.</p>}

        {posts && posts.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-10 text-center">
            <p className="text-4xl mb-2" aria-hidden="true">✅</p>
            <p className="text-gray-700 font-medium">Nothing to review</p>
            <p className="text-sm text-gray-500">No posts have been reported.</p>
          </div>
        )}

        <div className="space-y-4">
          {posts?.map((post) => (
            <div key={post.id} className="bg-white rounded-lg shadow-sm p-5">
              {/* Header: team, type, status */}
              <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                <Link to={`/fanbase/team/${post.team.id}`} className="font-medium text-green-700 hover:underline">
                  {post.team.name}
                </Link>
                <span className="text-gray-300">·</span>
                <span className="text-gray-500">{POST_TYPE_LABELS[post.postType] ?? post.postType}</span>
                <span className={`ml-auto px-2 py-0.5 rounded-full font-medium ${
                  post.hidden ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {post.hidden ? 'Hidden' : 'Still visible'} · {post.reportCount} report{post.reportCount === 1 ? '' : 's'}
                </span>
              </div>

              {/* The post itself */}
              <h2 className="font-semibold text-gray-900">{post.title}</h2>
              <p className="text-sm text-gray-700 whitespace-pre-line mt-1">{post.body}</p>
              {post.photoUrl && (
                <img src={post.photoUrl} alt="" className="mt-3 max-h-48 rounded-md border border-gray-100" />
              )}
              <p className="text-xs text-gray-400 mt-2">
                by {post.authorName} · {formatRelativeTime(post.createdAt)}
              </p>

              {/* Why it was reported */}
              <ul className="mt-4 bg-gray-50 rounded-md p-3 space-y-1.5">
                {post.reports.map((r) => (
                  <li key={r.id} className="text-xs text-gray-600">
                    <span className="font-medium text-gray-800">{r.reason}</span>
                    {r.details && <> — “{r.details}”</>}
                    <span className="text-gray-400"> · {r.reporterName}, {formatRelativeTime(r.createdAt)}</span>
                  </li>
                ))}
              </ul>

              {/* Actions */}
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => moderate.mutate({ postId: post.id, action: 'keep' })}
                  disabled={moderate.isPending}
                  className="text-sm border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-60"
                >
                  Keep post
                </button>
                <button
                  onClick={() => handleRemove(post)}
                  disabled={moderate.isPending}
                  className="text-sm bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors disabled:opacity-60"
                >
                  Remove post
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
