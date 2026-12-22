import { Request, Response } from 'express';
import prisma from '../config/database';
import { normalizeCity } from '../utils/normalizeCity';

// Returns all upcoming (status=NS) matches in one city and date range, earliest first.
// Shared by the single-city search and the multi-city trip search below.
async function findUpcomingMatches(city: string, from: string, to: string) {
  // Normalize city input the same way the sync job normalizes stored values
  const cityNorm = normalizeCity(city);

  const fromDate = new Date(from);
  const toDate   = new Date(to);

  // Set end-of-day on the to date so matches on the final day are included.
  // Without this, a 20:00 UTC match on the last day would be excluded because
  // new Date('2026-04-30') defaults to midnight (00:00:00 UTC).
  toDate.setHours(23, 59, 59, 999);

  return prisma.match.findMany({
    where: {
      stadium: { cityNormalized: cityNorm },
      matchDate: { gte: fromDate, lte: toDate },
      status: 'NS', // only upcoming matches
    },
    include: {
      homeTeam: true,
      awayTeam: true,
      league:   true,
      stadium:  true,
    },
    orderBy: { matchDate: 'asc' },
  });
}

// GET /api/matches/search?city=london&from=2026-04-01&to=2026-04-30
// Returns all upcoming (status=NS) matches in the given city and date range.
// Results are sorted by date ascending (earliest match first).
export const searchMatches = async (req: Request, res: Response) => {
  try {
    const { city, from, to } = req.query as { city?: string; from?: string; to?: string };

    // All three parameters are required
    if (!city || !from || !to) {
      return res.status(400).json({ error: 'city, from, and to are required' });
    }

    const matches = await findUpcomingMatches(city, from, to);

    res.json({ matches, total: matches.length });
  } catch (error) {
    console.error('Error searching matches:', error);
    res.status(500).json({ error: 'Failed to search matches' });
  }
};

// Maximum number of legs (city + date range pairs) in one trip search.
// Each leg is one database query, so this keeps a single request from running too many.
export const MAX_TRIP_LEGS = 10;

// Express gives a single query value as a string and a repeated one as an array.
// This always returns an array of strings, ignoring anything that isn't a string.
function toStringArray(value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value];
  return values.filter((v): v is string => typeof v === 'string');
}

// Returns true for a valid YYYY-MM-DD date string
function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value).getTime());
}

// GET /api/matches/multi-search?city=london&from=2026-04-01&to=2026-04-03&city=madrid&from=2026-04-04&to=2026-04-06
// Multi-Game trip search (Phase 25): one "leg" per city + date range.
// The params repeat once per leg, in order — the 1st city goes with the 1st from/to, and so on.
// Returns one result group per leg, in the same order, each with its own matches and total.
export const multiSearchMatches = async (req: Request, res: Response) => {
  try {
    const cities = toStringArray(req.query.city);
    const froms  = toStringArray(req.query.from);
    const tos    = toStringArray(req.query.to);

    // Every leg needs a city, a from date, and a to date
    if (cities.length === 0 || cities.length !== froms.length || cities.length !== tos.length) {
      return res.status(400).json({ error: 'Each leg needs a city, from, and to' });
    }

    if (cities.length > MAX_TRIP_LEGS) {
      return res.status(400).json({ error: `A trip can have at most ${MAX_TRIP_LEGS} legs` });
    }

    // Build the legs and validate each one, so the error can say which leg is wrong
    const legs = cities.map((city, i) => ({ city: city.trim(), from: froms[i], to: tos[i] }));

    for (let i = 0; i < legs.length; i++) {
      const leg = legs[i];
      if (!leg.city) {
        return res.status(400).json({ error: `Leg ${i + 1}: city is required` });
      }
      if (!isValidDate(leg.from) || !isValidDate(leg.to)) {
        return res.status(400).json({ error: `Leg ${i + 1}: dates must be in YYYY-MM-DD format` });
      }
      if (leg.from > leg.to) {
        return res.status(400).json({ error: `Leg ${i + 1}: from date must be before the to date` });
      }
    }

    // Run all leg queries at the same time instead of one after another
    const results = await Promise.all(
      legs.map(leg => findUpcomingMatches(leg.city, leg.from, leg.to))
    );

    const legResults = legs.map((leg, i) => ({
      ...leg,
      matches: results[i],
      total: results[i].length,
    }));

    res.json({
      legs: legResults,
      total: legResults.reduce((sum, leg) => sum + leg.total, 0),
    });
  } catch (error) {
    console.error('Error in multi-city search:', error);
    res.status(500).json({ error: 'Failed to search matches' });
  }
};

// GET /api/matches/:id
// Returns full match details including team standings for the stats section.
export const getMatchById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);

    // Validate that the id is a number
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Match id must be a number' });
    }

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        homeTeam: true,
        awayTeam: true,
        league:   true,
        stadium:  true,
      },
    });

    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }

    // Fetch current season standings for both teams in this league.
    // We use a separate query here to keep the main match query simple.
    // getCurrentSeason is not exported from sync.service.ts, so we inline the logic.
    const season = Math.min(new Date().getFullYear() - 1, 2024); // same cap as sync job

    const [homeTeamStanding, awayTeamStanding] = await Promise.all([
      prisma.teamStanding.findUnique({
        where: {
          teamId_leagueId_season: {
            teamId:   match.homeTeamId,
            leagueId: match.leagueId,
            season,
          },
        },
      }),
      prisma.teamStanding.findUnique({
        where: {
          teamId_leagueId_season: {
            teamId:   match.awayTeamId,
            leagueId: match.leagueId,
            season,
          },
        },
      }),
    ]);

    // Return match with standings attached
    // homeTeamStanding and awayTeamStanding may be null (new teams, recently promoted, etc.)
    res.json({ ...match, homeTeamStanding, awayTeamStanding });
  } catch (error) {
    console.error('Error fetching match:', error);
    res.status(500).json({ error: 'Failed to fetch match' });
  }
};
