// Tests for forgot / reset password:
//   POST /api/auth/forgot-password
//   POST /api/auth/reset-password
// Prisma, bcrypt and the email service are mocked — no database or real email needed.

import request from 'supertest';
import crypto from 'crypto';
import app from '../app';

process.env.JWT_SECRET = 'test-secret-for-jest';

jest.mock('../config/database', () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    passwordResetToken: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      deleteMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

jest.mock('../services/email.service', () => ({
  sendContactEmail: jest.fn(),
  sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn().mockResolvedValue('new-hash'),
}));

import prisma from '../config/database';
import { sendPasswordResetEmail } from '../services/email.service';
const mockPrisma = prisma as jest.Mocked<typeof prisma>;
const mockSendEmail = sendPasswordResetEmail as jest.Mock;

const USER = { id: 7, email: 'fan@example.com', name: 'Fan' };
const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

describe('POST /api/auth/forgot-password', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 400 without an email', async () => {
    const res = await request(app).post('/api/auth/forgot-password').send({});
    expect(res.status).toBe(400);
  });

  it('returns the generic message and sends nothing for an unknown email', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/If an account exists/);
    expect(mockSendEmail).not.toHaveBeenCalled();
  });

  it('stores a hashed token and emails a link containing the plain token', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(USER);

    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'fan@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/If an account exists/);

    // Older unused tokens are cleared first
    expect(mockPrisma.passwordResetToken.deleteMany).toHaveBeenCalledWith({
      where: { userId: 7, usedAt: null },
    });

    // The emailed link carries the plain token; the database gets only its hash
    const resetUrl: string = mockSendEmail.mock.calls[0][2];
    const token = new URL(resetUrl).searchParams.get('token')!;
    expect(token).toHaveLength(64);

    const saved = (mockPrisma.passwordResetToken.create as jest.Mock).mock.calls[0][0].data;
    expect(saved.tokenHash).toBe(sha256(token));
    expect(saved.tokenHash).not.toBe(token);
    expect(saved.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  // If sending the email fails, the answer must still be the generic 200 —
  // a 500 would reveal that the account exists.
  it('still returns the generic message when sending the email fails', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(USER);
    mockSendEmail.mockRejectedValueOnce(new Error('SMTP down'));
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'fan@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/If an account exists/);
    errorSpy.mockRestore();
  });
});

describe('POST /api/auth/reset-password', () => {
  beforeEach(() => jest.clearAllMocks());

  const future = () => new Date(Date.now() + 10 * 60 * 1000);

  it('returns 400 when the password is too short', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'abc', password: 'short' });
    expect(res.status).toBe(400);
  });

  it('returns 400 for an unknown token', async () => {
    (mockPrisma.passwordResetToken.findUnique as jest.Mock).mockResolvedValue(null);
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'abc', password: 'newpassword1' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/invalid or has expired/);
  });

  it('returns 400 for an expired token', async () => {
    (mockPrisma.passwordResetToken.findUnique as jest.Mock).mockResolvedValue({
      id: 1, userId: 7, usedAt: null, expiresAt: new Date(Date.now() - 1000), user: USER,
    });
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'abc', password: 'newpassword1' });
    expect(res.status).toBe(400);
  });

  it('returns 400 for a token that was already used', async () => {
    (mockPrisma.passwordResetToken.findUnique as jest.Mock).mockResolvedValue({
      id: 1, userId: 7, usedAt: new Date(), expiresAt: future(), user: USER,
    });
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'abc', password: 'newpassword1' });
    expect(res.status).toBe(400);
  });

  // Two requests with the same link at the same moment: only the first may use it
  it('returns 400 when the token was used by another request in the meantime', async () => {
    (mockPrisma.passwordResetToken.findUnique as jest.Mock).mockResolvedValue({
      id: 1, userId: 7, usedAt: null, expiresAt: future(), user: USER,
    });
    (mockPrisma.passwordResetToken.updateMany as jest.Mock).mockResolvedValue({ count: 0 });

    const res = await request(app).post('/api/auth/reset-password').send({ token: 'abc', password: 'newpassword1' });

    expect(res.status).toBe(400);
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  it('saves the new password, uses up the token and signs the user in', async () => {
    (mockPrisma.passwordResetToken.findUnique as jest.Mock).mockResolvedValue({
      id: 1, userId: 7, usedAt: null, expiresAt: future(), user: USER,
    });
    (mockPrisma.passwordResetToken.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

    const res = await request(app).post('/api/auth/reset-password').send({ token: 'abc', password: 'newpassword1' });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ id: 7, email: 'fan@example.com', level: 3 });

    // Looked up by hash, not by the plain token
    expect(mockPrisma.passwordResetToken.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { tokenHash: sha256('abc') } })
    );
    expect(mockPrisma.user.update).toHaveBeenCalledWith({ where: { id: 7 }, data: { passwordHash: 'new-hash' } });
    // The token is claimed only if it is still unused
    expect(mockPrisma.passwordResetToken.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 1, usedAt: null } })
    );
    expect(res.headers['set-cookie'][0]).toMatch(/^token=/);
  });
});
