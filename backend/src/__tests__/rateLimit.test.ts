// Unit test for the strict rate limiter used on login, register, and contact.
// Uses a tiny Express app with one dummy route, so no database is needed.
import express from 'express';
import request from 'supertest';
import { strictLimiter } from '../middleware/rateLimit.middleware';

describe('strictLimiter', () => {
  it('allows 20 requests per IP, then returns 429', async () => {
    // The limiter is skipped when NODE_ENV is 'test' — turn that off for this test only
    const savedNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    try {
      const app = express();
      app.post('/limited', strictLimiter, (_req, res) => res.json({ ok: true }));

      // The first 20 requests should all succeed
      for (let i = 0; i < 20; i++) {
        const res = await request(app).post('/limited');
        expect(res.status).toBe(200);
      }

      // The 21st request is blocked with a JSON error message
      const blocked = await request(app).post('/limited');
      expect(blocked.status).toBe(429);
      expect(blocked.body.error).toContain('Too many attempts');
    } finally {
      process.env.NODE_ENV = savedNodeEnv;
    }
  });
});
