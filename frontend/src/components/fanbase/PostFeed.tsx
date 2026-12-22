import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Post } from '../../types';
import { PostCard } from './PostCard';
import { SkeletonCard } from '../SkeletonCard';
import { PostFilterPills } from './PostFilterPills';
import { CategoryEmptyState } from './CategoryEmptyState';

// Number of posts per page — must match the backend PAGE_SIZE constant
const PAGE_SIZE = 10;

interface PostFeedProps {
  activeTab: string;
  onTabChange: (slug: string) => void;
  posts: Post[];
  isLoading: boolean;
  total: number;
  page: number;
  onPageChange: (page: number) => void;
  // These three are passed down to PostCard → PostCardActions for upvote/edit/delete
  teamId: string | undefined;
  postType: string | undefined;
  onEdit: (post: Post) => void;
  // Used by the empty-state buttons (Share Your Seat, Recommend a Place, ...)
  onAddTip: () => void;
}

// PostFeed renders the filter pills, animated post list, per-category empty states, and pagination.
// The parent (TeamFanBasePage) owns the URL state and passes it down as props.
export const PostFeed: React.FC<PostFeedProps> = ({
  activeTab, onTabChange, posts, isLoading, total, page, onPageChange,
  teamId, postType, onEdit, onAddTip,
}) => {
  const isEmpty = !isLoading && posts.length === 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div>
      {/* Filter pills (Phase 28) — the active pill is kept in the URL by the parent */}
      <PostFilterPills activeTab={activeTab} onTabChange={onTabChange} />

      {/* Tab content — AnimatePresence causes the old tab to fade out before the new one fades in */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {/* Loading state — 3 skeleton cards while posts are being fetched */}
          {isLoading && (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <SkeletonCard key={i} className="h-32" />)}
            </div>
          )}

          {/* Empty state — each category has its own message and call to action */}
          {isEmpty && <CategoryEmptyState activeTab={activeTab} onAddTip={onAddTip} />}

          {/* Post list — rendered once data arrives and is non-empty */}
          {!isLoading && posts.length > 0 && (
            <div className="space-y-4">
              {posts.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  teamId={teamId}
                  postType={postType}
                  page={page}
                  onEdit={onEdit}
                />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Pagination — only shown when there are more posts than fit on one page */}
      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between mt-8 pt-4 border-t border-gray-100">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors min-h-[48px]"
          >
            ← Previous
          </button>
          <span className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors min-h-[48px]"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};
