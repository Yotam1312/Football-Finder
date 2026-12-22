import { Router } from 'express';
import {
  triggerSync,
  getReportedPosts,
  keepReportedPost,
  removeReportedPost,
} from '../controllers/admin.controller';
import { requireAdminKey, requireAdminUser } from '../middleware/adminAuth.middleware';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// POST /api/admin/sync — manually trigger the fixture sync
// Protected by API key — set ADMIN_API_KEY in environment variables.
// Callers must include the header: x-admin-api-key: <your-key>
router.post('/sync', requireAdminKey, triggerSync);

// ── Moderation (used by the /admin page in the browser) ─────────────────────
// Signed-in users whose email is in ADMIN_EMAILS only.

// GET /api/admin/reports — every reported post with its reports
router.get('/reports', requireAuth, requireAdminUser, getReportedPosts);

// POST /api/admin/reports/:postId/keep — clear the reports and show the post again
router.post('/reports/:postId/keep', requireAuth, requireAdminUser, keepReportedPost);

// DELETE /api/admin/reports/:postId — delete the post permanently
router.delete('/reports/:postId', requireAuth, requireAdminUser, removeReportedPost);

export default router;
