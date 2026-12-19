// Integration tests for GET /api/matches/multi-search (Phase 25 — Multi-Game Search)
// Validation tests need no data. The grouping tests create their own fake matches
// (apiFootballId >= 9_500_000) and delete them afterwards.
import request from 'supertest';
import app from '../app';
import prisma from '../config/database';

// Fake data created for the grouping tests
const FAKE_MATCH_IDS = [9_500_001, 9_500_002, 9_500_003];
let leagueId: number;
let teamIds: number[] = [];
let stadiumIds: number[] = [];

beforeAll(async () => {
  const league = await prisma.league.create({
    data: { apiFootballId: 9_500_000, name: 'Test League', country: 'Testland' },
  });
  leagueId = league.id;

  const teamA = await prisma.team.create({ data: { apiFootballId: 9_500_001, name: 'Test Team A' } });
  const teamB = await prisma.team.create({ data: { apiFootballId: 9_500_002, name: 'Test Team B' } });
  teamIds = [teamA.id, teamB.id];

  // Two test cities — names unlikely to clash with real data
  const alpha = await prisma.stadium.create({
    data: { name: 'Alpha Arena', city: 'Alphaville', cityNormalized: 'alphaville', timezone: 'UTC' },
  });
  const beta = await prisma.stadium.create({
    data: { name: 'Beta Ground', city: 'Betatown', cityNormalized: 'betatown', timezone: 'UTC' },
  });
  stadiumIds = [alpha.id, beta.id];

  // Alphaville: two matches on 1 and 2 June 2030. Betatown: one match on 10 June 2030.
  const fixtures = [
    { apiFootballId: FAKE_MATCH_IDS[0], stadiumId: alpha.id, matchDate: new Date('2030-06-01T15:00:00Z') },
    { apiFootballId: FAKE_MATCH_IDS[1], stadiumId: alpha.id, matchDate: new Date('2030-06-02T20:00:00Z') },
    { apiFootballId: FAKE_MATCH_IDS[2], stadiumId: beta.id,  matchDate: new Date('2030-06-10T15:00:00Z') },
  ];
  for (const f of fixtures) {
    await prisma.match.create({
      data: { ...f, leagueId, homeTeamId: teamA.id, awayTeamId: teamB.id, status: 'NS' },
    });
  }
});

afterAll(async () => {
  // Delete in reverse dependency order: matches -> stadiums/teams -> league
  await prisma.match.deleteMany({ where: { apiFootballId: { in: FAKE_MATCH_IDS } } });
  await prisma.stadium.deleteMany({ where: { id: { in: stadiumIds } } });
  await prisma.team.deleteMany({ where: { id: { in: teamIds } } });
  await prisma.league.delete({ where: { id: leagueId } });
  await prisma.$disconnect();
});

describe('GET /api/matches/multi-search — validation', () => {
  it('returns 400 when no legs are given', async () => {
    const res = await request(app).get('/api/matches/multi-search');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 when a leg is missing its dates', async () => {
    const res = await request(app)
      .get('/api/matches/multi-search?city=london&from=2030-06-01&to=2030-06-02&city=madrid');
    expect(res.status).toBe(400);
  });

  it('returns 400 for an invalid date', async () => {
    const res = await request(app)
      .get('/api/matches/multi-search?city=london&from=not-a-date&to=2030-06-02');
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Leg 1');
  });

  it('returns 400 when from is after to, naming the leg', async () => {
    const res = await request(app)
      .get('/api/matches/multi-search?city=london&from=2030-06-01&to=2030-06-02&city=madrid&from=2030-06-09&to=2030-06-05');
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Leg 2');
  });

  it('returns 400 when there are more than 10 legs', async () => {
    const leg = 'city=london&from=2030-06-01&to=2030-06-02';
    const res = await request(app)
      .get(`/api/matches/multi-search?${Array(11).fill(leg).join('&')}`);
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('at most 10');
  });
});

describe('GET /api/matches/multi-search — grouped results', () => {
  it('returns one group per leg, in order, with per-leg totals', async () => {
    const res = await request(app)
      .get('/api/matches/multi-search?city=Alphaville&from=2030-06-01&to=2030-06-05&city=betatown&from=2030-06-08&to=2030-06-12');

    expect(res.status).toBe(200);
    expect(res.body.legs).toHaveLength(2);
    expect(res.body.total).toBe(3);

    const [first, second] = res.body.legs;
    // City is returned as the user typed it, so the UI can show it as the section title
    expect(first.city).toBe('Alphaville');
    expect(first.total).toBe(2);
    expect(first.matches[0].stadium.name).toBe('Alpha Arena');
    expect(second.city).toBe('betatown');
    expect(second.total).toBe(1);
  });

  it('includes a match on the last day of a leg', async () => {
    // The 20:00 match on 2 June must be included when to=2030-06-02
    const res = await request(app)
      .get('/api/matches/multi-search?city=alphaville&from=2030-06-02&to=2030-06-02');
    expect(res.status).toBe(200);
    expect(res.body.legs[0].total).toBe(1);
  });

  it('returns an empty group (not an error) for a city with no matches', async () => {
    const res = await request(app)
      .get('/api/matches/multi-search?city=alphaville&from=2030-06-01&to=2030-06-05&city=nowhereville&from=2030-06-01&to=2030-06-05');
    expect(res.status).toBe(200);
    expect(res.body.legs[0].total).toBe(2);
    expect(res.body.legs[1].total).toBe(0);
    expect(res.body.legs[1].matches).toEqual([]);
  });

  it('works with a single leg', async () => {
    const res = await request(app)
      .get('/api/matches/multi-search?city=betatown&from=2030-06-01&to=2030-06-30');
    expect(res.status).toBe(200);
    expect(res.body.legs).toHaveLength(1);
    expect(res.body.legs[0].total).toBe(1);
  });
});
