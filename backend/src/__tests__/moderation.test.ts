// Tests for post reporting (POST /api/posts/:postId/report) and the admin
// moderation endpoints (/api/admin/reports).
// Prisma is mocked so tests don't need a real database connection.

import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app';

process.env.JWT_SECRET = 'test-secret-for-jest';
process.env.ADMIN_EMAILS = 'admin@example.com, second-admin@example.com';

jest.mock('../config/database', () => ({
  __esModule: true,
  default: {
    post: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    postReport: {
      findUnique: jest.fn(),
      create: jest.fn(),
      count: jest.fn(),
      deleteMany: jest.fn(),
    },
    upvote: {
      deleteMany: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

import prisma from '../config/database';
import { isAdminEmail } from '../utils/isAdminEmail';
const mockPrisma = prisma as jest.Mocked<typeof prisma>;

const makeAuthCookie = (userId: number, level = 3): string => {
  const token = jwt.sign({ userId, level }, process.env.JWT_SECRET!);
  return `token=${token}`;
};

// A post written by user 1
const POST = { id: 5, userId: 1, reported: false };

describe('isAdminEmail', () => {
  it('matches emails listed in ADMIN_EMAILS (spaces around list entries are fine)', () => {
    expect(isAdminEmail('admin@example.com')).toBe(true);
    expect(isAdminEmail('second-admin@example.com')).toBe(true);
    expect(isAdminEmail('someone@example.com')).toBe(false);
  });

  // Registration stores emails exactly as typed, so "Admin@Example.com" is a different
  // account from "admin@example.com". It must not get admin rights.
  it('does not treat a case or whitespace variant of an admin email as admin', () => {
    expect(isAdminEmail('Admin@Example.com')).toBe(false);
    expect(isAdminEmail(' admin@example.com')).toBe(false);
  });
});

describe('POST /api/posts/:postId/report', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 401 without a cookie', async () => {
    const res = await request(app).post('/api/posts/5/report').send({ reason: 'Spam' });
    expect(res.status).toBe(401);
  });

  it('returns 400 for an invalid reason', async () => {
    const res = await request(app)
      .post('/api/posts/5/report')
      .set('Cookie', makeAuthCookie(2))
      .send({ reason: 'Boring' });
    expect(res.status).toBe(400);
  });

  it('returns 404 when the post does not exist', async () => {
    (mockPrisma.post.findUnique as jest.Mock).mockResolvedValue(null);
    const res = await request(app)
      .post('/api/posts/5/report')
      .set('Cookie', makeAuthCookie(2))
      .send({ reason: 'Spam' });
    expect(res.status).toBe(404);
  });

  it('returns 400 when reporting your own post', async () => {
    (mockPrisma.post.findUnique as jest.Mock).mockResolvedValue(POST);
    const res = await request(app)
      .post('/api/posts/5/report')
      .set('Cookie', makeAuthCookie(1))
      .send({ reason: 'Spam' });
    expect(res.status).toBe(400);
  });

  it('returns 409 when the user already reported the post', async () => {
    (mockPrisma.post.findUnique as jest.Mock).mockResolvedValue(POST);
    (mockPrisma.postReport.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
    const res = await request(app)
      .post('/api/posts/5/report')
      .set('Cookie', makeAuthCookie(2))
      .send({ reason: 'Spam' });
    expect(res.status).toBe(409);
  });

  it('records the report and keeps the post visible below the threshold', async () => {
    (mockPrisma.post.findUnique as jest.Mock).mockResolvedValue(POST);
    (mockPrisma.postReport.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.postReport.count as jest.Mock).mockResolvedValue(1);

    const res = await request(app)
      .post('/api/posts/5/report')
      .set('Cookie', makeAuthCookie(2))
      .send({ reason: 'Offensive', details: '  rude  ' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ reported: true, hidden: false });
    expect(mockPrisma.postReport.create).toHaveBeenCalledWith({
      data: { postId: 5, userId: 2, reason: 'Offensive', details: 'rude' },
    });
    expect(mockPrisma.post.update).not.toHaveBeenCalled();
  });

  it('returns 409 (not 500) when two identical reports arrive at the same time', async () => {
    (mockPrisma.post.findUnique as jest.Mock).mockResolvedValue(POST);
    (mockPrisma.postReport.findUnique as jest.Mock).mockResolvedValue(null);
    // The database's unique (postId, userId) rule rejects the second insert
    (mockPrisma.postReport.create as jest.Mock).mockRejectedValueOnce({ code: 'P2002' });

    const res = await request(app)
      .post('/api/posts/5/report')
      .set('Cookie', makeAuthCookie(2))
      .send({ reason: 'Spam' });

    expect(res.status).toBe(409);
  });

  it('hides the post once it reaches 3 reports', async () => {
    (mockPrisma.post.findUnique as jest.Mock).mockResolvedValue(POST);
    (mockPrisma.postReport.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.postReport.count as jest.Mock).mockResolvedValue(3);

    const res = await request(app)
      .post('/api/posts/5/report')
      .set('Cookie', makeAuthCookie(2))
      .send({ reason: 'Spam' });

    expect(res.status).toBe(201);
    expect(res.body.hidden).toBe(true);
    expect(mockPrisma.post.update).toHaveBeenCalledWith({
      where: { id: 5 },
      data: { reported: true },
    });
  });
});

describe('/api/admin/reports', () => {
  beforeEach(() => jest.clearAllMocks());

  const asAdmin = () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 9, email: 'admin@example.com' });
    return makeAuthCookie(9);
  };

  it('returns 401 without a cookie', async () => {
    const res = await request(app).get('/api/admin/reports');
    expect(res.status).toBe(401);
  });

  it('returns 403 for a signed-in user who is not an admin', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 2, email: 'fan@example.com' });
    const res = await request(app).get('/api/admin/reports').set('Cookie', makeAuthCookie(2));
    expect(res.status).toBe(403);
  });

  it('returns 403 for a non-admin on keep and remove, and changes nothing', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 2, email: 'fan@example.com' });

    const keep = await request(app).post('/api/admin/reports/5/keep').set('Cookie', makeAuthCookie(2));
    const remove = await request(app).delete('/api/admin/reports/5').set('Cookie', makeAuthCookie(2));

    expect(keep.status).toBe(403);
    expect(remove.status).toBe(403);
    expect(mockPrisma.postReport.deleteMany).not.toHaveBeenCalled();
    expect(mockPrisma.post.delete).not.toHaveBeenCalled();
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  it('returns 401 without a cookie on keep and remove', async () => {
    const keep = await request(app).post('/api/admin/reports/5/keep');
    const remove = await request(app).delete('/api/admin/reports/5');
    expect(keep.status).toBe(401);
    expect(remove.status).toBe(401);
  });

  it('returns 400 for an invalid post id', async () => {
    const res = await request(app).delete('/api/admin/reports/abc').set('Cookie', asAdmin());
    expect(res.status).toBe(400);
  });

  it('lists reported posts, most-reported first', async () => {
    const report = (id: number) => ({
      id, reason: 'Spam', details: null, createdAt: new Date(), user: { name: `User ${id}` },
    });
    (mockPrisma.post.findMany as jest.Mock).mockResolvedValue([
      { id: 1, title: 'A', body: 'a', postType: 'GENERAL_TIP', authorName: 'X', photoUrl: null,
        createdAt: new Date(), reported: false, team: { id: 1, name: 'Arsenal', logoUrl: null },
        reports: [report(1)] },
      { id: 2, title: 'B', body: 'b', postType: 'GENERAL_TIP', authorName: 'Y', photoUrl: null,
        createdAt: new Date(), reported: true, team: { id: 1, name: 'Arsenal', logoUrl: null },
        reports: [report(2), report(3), report(4)] },
    ]);

    const res = await request(app).get('/api/admin/reports').set('Cookie', asAdmin());

    expect(res.status).toBe(200);
    expect(res.body.posts.map((p: { id: number }) => p.id)).toEqual([2, 1]);
    expect(res.body.posts[0]).toMatchObject({ reportCount: 3, hidden: true });
    expect(res.body.posts[0].reports[0].reporterName).toBe('User 2');
  });

  it('keep: clears the reports and shows the post again', async () => {
    (mockPrisma.post.findUnique as jest.Mock).mockResolvedValue({ ...POST, reported: true });
    (mockPrisma.$transaction as jest.Mock).mockResolvedValue([]);

    const res = await request(app).post('/api/admin/reports/5/keep').set('Cookie', asAdmin());

    expect(res.status).toBe(200);
    expect(mockPrisma.postReport.deleteMany).toHaveBeenCalledWith({ where: { postId: 5 } });
    expect(mockPrisma.post.update).toHaveBeenCalledWith({ where: { id: 5 }, data: { reported: false } });
  });

  it('remove: deletes the post and its upvotes', async () => {
    (mockPrisma.post.findUnique as jest.Mock).mockResolvedValue(POST);
    (mockPrisma.$transaction as jest.Mock).mockResolvedValue([]);

    const res = await request(app).delete('/api/admin/reports/5').set('Cookie', asAdmin());

    expect(res.status).toBe(200);
    expect(mockPrisma.upvote.deleteMany).toHaveBeenCalledWith({ where: { postId: 5 } });
    expect(mockPrisma.post.delete).toHaveBeenCalledWith({ where: { id: 5 } });
  });

  it('returns 404 when removing a post that does not exist', async () => {
    (mockPrisma.post.findUnique as jest.Mock).mockResolvedValue(null);
    const res = await request(app).delete('/api/admin/reports/5').set('Cookie', asAdmin());
    expect(res.status).toBe(404);
  });
});
