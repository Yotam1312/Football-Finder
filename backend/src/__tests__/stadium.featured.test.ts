// Integration tests for GET /api/stadiums/featured (Phase 27, STAD-HUB-03/04)
// Creates its own stadiums with very large capacities so they rank first,
// whatever else is in the database, and deletes them afterwards.
import request from 'supertest';
import app from '../app';
import prisma from '../config/database';

describe('GET /api/stadiums/featured', () => {
  // Bigger than any real stadium, so these two are always the top 2
  const testStadiums = [
    { name: 'Phase 27 Big Ground', capacity: 900_000 },
    { name: 'Phase 27 Medium Ground', capacity: 800_000 },
    { name: 'Phase 27 Unknown Ground', capacity: null },
  ];
  const createdIds: number[] = [];

  beforeAll(async () => {
    for (const s of testStadiums) {
      const created = await prisma.stadium.create({
        data: { name: s.name, city: 'Testville', cityNormalized: 'testville', timezone: 'UTC', capacity: s.capacity },
      });
      createdIds.push(created.id);
    }
  });

  afterAll(async () => {
    await prisma.stadium.deleteMany({ where: { id: { in: createdIds } } });
  });

  it('returns stadiums ordered by capacity, largest first', async () => {
    const res = await request(app).get('/api/stadiums/featured');
    expect(res.status).toBe(200);
    expect(res.body.stadiums[0]).toMatchObject({ name: 'Phase 27 Big Ground', capacity: 900_000, team: null });
    expect(res.body.stadiums[1]).toMatchObject({ name: 'Phase 27 Medium Ground', capacity: 800_000 });
  });

  it('skips stadiums without a capacity and returns at most 6', async () => {
    const res = await request(app).get('/api/stadiums/featured');
    const names = res.body.stadiums.map((s: { name: string }) => s.name);
    expect(names).not.toContain('Phase 27 Unknown Ground');
    expect(res.body.stadiums.length).toBeLessThanOrEqual(6);
  });

  it('includes capacity in the stadium detail response', async () => {
    const res = await request(app).get(`/api/stadiums/${createdIds[0]}`);
    expect(res.status).toBe(200);
    expect(res.body.stadium.capacity).toBe(900_000);
  });

  it('includes capacity in the stadium search response', async () => {
    const res = await request(app).get('/api/stadiums/search?q=Phase 27 Unknown');
    expect(res.status).toBe(200);
    // Present but null — the hub card hides it
    expect(res.body.stadiums[0]).toHaveProperty('capacity', null);
  });
});
