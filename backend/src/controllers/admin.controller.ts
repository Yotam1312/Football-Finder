import { Request, Response } from 'express';
import prisma from '../config/database';
import { runFixtureSync } from '../jobs/sync.service';

// Manual sync trigger — for development use only.
// This lets you run the sync job on demand without waiting for midnight.
// IMPORTANT: Each trigger uses ~10 API calls. Free tier is 100/day.
// Do not call this repeatedly — run once, then work from the populated DB.
export const triggerSync = async (req: Request, res: Response) => {
  try {
    console.log('[Admin] Manual sync triggered via API');

    // Run sync in the background so the HTTP request returns immediately
    // The sync takes ~30 seconds — we don't want the request to time out
    runFixtureSync().catch((error) => {
      console.error('[Admin] Background sync failed:', error);
    });

    res.json({
      message: 'Sync started in background. Check server logs for progress.',
      warning: 'Each sync uses ~10 API calls. Free tier limit is 100/day.',
    });
  } catch (error) {
    console.error('Failed to trigger sync:', error);
    res.status(500).json({ error: 'Failed to trigger sync' });
  }
};

// ── Moderation ─────────────────────────────────────────────────────────────

// GET /api/admin/reports
// Returns every post that has at least one report, most-reported first.
// Each post includes its team and the list of reports (reason, details, reporter name, date).
export const getReportedPosts = async (_req: Request, res: Response) => {
  try {
    const posts = await prisma.post.findMany({
      where: { reports: { some: {} } },
      include: {
        team: { select: { id: true, name: true, logoUrl: true } },
        reports: {
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { name: true } } },
        },
      },
    });

    // Shape the response and sort by number of reports (highest first)
    const result = posts
      .map((post) => ({
        id: post.id,
        title: post.title,
        body: post.body,
        postType: post.postType,
        authorName: post.authorName,
        photoUrl: post.photoUrl,
        createdAt: post.createdAt,
        hidden: post.reported,
        team: post.team,
        reportCount: post.reports.length,
        reports: post.reports.map((r) => ({
          id: r.id,
          reason: r.reason,
          details: r.details,
          reporterName: r.user.name,
          createdAt: r.createdAt,
        })),
      }))
      .sort((a, b) => b.reportCount - a.reportCount);

    res.json({ posts: result });
  } catch (error) {
    console.error('Error fetching reported posts:', error);
    res.status(500).json({ error: 'Failed to fetch reported posts' });
  }
};

// POST /api/admin/reports/:postId/keep
// The admin decided the post is fine: clear its reports and make it visible again.
export const keepReportedPost = async (req: Request, res: Response) => {
  try {
    const postId = parseInt(req.params.postId, 10);
    if (isNaN(postId)) {
      return res.status(400).json({ error: 'postId must be a number' });
    }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Both steps together, so we never end up with "visible but still in the queue" or the reverse
    await prisma.$transaction([
      prisma.postReport.deleteMany({ where: { postId } }),
      prisma.post.update({ where: { id: postId }, data: { reported: false } }),
    ]);

    res.json({ message: 'Post kept' });
  } catch (error) {
    console.error('Error keeping reported post:', error);
    res.status(500).json({ error: 'Failed to keep post' });
  }
};

// DELETE /api/admin/reports/:postId
// The admin decided the post breaks the rules: delete it for good.
// Reports are deleted automatically (onDelete: Cascade); upvotes must be deleted first.
export const removeReportedPost = async (req: Request, res: Response) => {
  try {
    const postId = parseInt(req.params.postId, 10);
    if (isNaN(postId)) {
      return res.status(400).json({ error: 'postId must be a number' });
    }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    await prisma.$transaction([
      prisma.upvote.deleteMany({ where: { postId } }),
      prisma.post.delete({ where: { id: postId } }),
    ]);

    res.json({ message: 'Post removed' });
  } catch (error) {
    console.error('Error removing reported post:', error);
    res.status(500).json({ error: 'Failed to remove post' });
  }
};
