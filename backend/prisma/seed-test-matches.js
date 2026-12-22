/**
 * seed-test-matches.js
 *
 * Inserts fake upcoming (status=NS) Premier League matches into the DB for
 * development/testing — works on a completely empty database.
 *
 * The league, teams, and stadiums are looked up by name/API id and created if
 * missing. They use the real API-Football ids, names, and logo URLs, so a later
 * real fixture sync updates these rows instead of creating duplicates.
 *
 * Run with:  node prisma/seed-test-matches.js
 * Remove with: node prisma/seed-test-matches.js --clean
 *
 * Fixtures that already exist are skipped, so to refresh the dates run --clean first.
 * --clean only removes the fake matches — teams, stadiums, and the league stay.
 *
 * Fake match apiFootballId values start at 9_000_000 to avoid colliding with real data.
 */

require('dotenv/config'); // Load DATABASE_URL from backend/.env
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Returns an ISO date string N days from today at the given UTC time (e.g. '15:00').
// Using relative dates means the fake fixtures are always in the future,
// no matter when the script is run.
function daysFromNow(days, time) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  const isoDay = date.toISOString().slice(0, 10); // 'YYYY-MM-DD'
  return `${isoDay}T${time}:00Z`;
}

// The league all fake matches belong to (real API-Football id)
const LEAGUE = { apiFootballId: 39, name: 'Premier League', country: 'England' };

// Teams used by the fake fixtures — key is a short name used in FAKE_FIXTURES below.
// apiFootballId values are the real API-Football team ids.
const TEAMS = {
  manUtd:    { apiFootballId: 33, name: 'Manchester United' },
  newcastle: { apiFootballId: 34, name: 'Newcastle' },
  liverpool: { apiFootballId: 40, name: 'Liverpool' },
  arsenal:   { apiFootballId: 42, name: 'Arsenal' },
  everton:   { apiFootballId: 45, name: 'Everton' },
  tottenham: { apiFootballId: 47, name: 'Tottenham' },
  westHam:   { apiFootballId: 48, name: 'West Ham' },
  chelsea:   { apiFootballId: 49, name: 'Chelsea' },
  manCity:   { apiFootballId: 50, name: 'Manchester City' },
  villa:     { apiFootballId: 66, name: 'Aston Villa' },
};

// Stadiums used by the fake fixtures — name + city match what the fixture sync stores
const STADIUMS = {
  emirates:      { name: 'Emirates Stadium', city: 'London' },
  stamford:      { name: 'Stamford Bridge',  city: 'London' },
  londonStadium: { name: 'London Stadium',   city: 'London' },
  oldTrafford:   { name: 'Old Trafford',     city: 'Manchester' },
  etihad:        { name: 'Etihad Stadium',   city: 'Manchester' },
  goodison:      { name: 'Goodison Park',    city: 'Liverpool' },
  anfield:       { name: 'Anfield',          city: 'Liverpool' },
  stJames:       { name: "St. James' Park",  city: 'Newcastle upon Tyne' },
};

// Fake upcoming fixtures — dates are relative to today (see daysFromNow above)
const FAKE_FIXTURES = [
  // London matches
  { apiId: 9_000_001, home: 'arsenal',   away: 'tottenham', stadium: 'emirates',      date: daysFromNow(3, '15:00') },
  { apiId: 9_000_002, home: 'chelsea',   away: 'villa',     stadium: 'stamford',      date: daysFromNow(3, '17:30') },
  { apiId: 9_000_003, home: 'westHam',   away: 'liverpool', stadium: 'londonStadium', date: daysFromNow(10, '15:00') },
  { apiId: 9_000_004, home: 'arsenal',   away: 'chelsea',   stadium: 'emirates',      date: daysFromNow(17, '14:00') },
  { apiId: 9_000_005, home: 'westHam',   away: 'manUtd',    stadium: 'londonStadium', date: daysFromNow(24, '14:00') },

  // Manchester matches
  { apiId: 9_000_006, home: 'manUtd',    away: 'arsenal',   stadium: 'oldTrafford',   date: daysFromNow(2, '15:00') },
  { apiId: 9_000_007, home: 'manUtd',    away: 'liverpool', stadium: 'oldTrafford',   date: daysFromNow(30, '14:00') },
  { apiId: 9_000_008, home: 'manUtd',    away: 'tottenham', stadium: 'oldTrafford',   date: daysFromNow(44, '14:00') },
  { apiId: 9_000_013, home: 'manCity',   away: 'arsenal',   stadium: 'etihad',        date: daysFromNow(3, '16:30') },
  { apiId: 9_000_014, home: 'manCity',   away: 'liverpool', stadium: 'etihad',        date: daysFromNow(31, '14:00') },

  // Liverpool matches
  { apiId: 9_000_009, home: 'everton',   away: 'arsenal',   stadium: 'goodison',      date: daysFromNow(9, '15:00') },
  { apiId: 9_000_010, home: 'everton',   away: 'chelsea',   stadium: 'goodison',      date: daysFromNow(23, '14:00') },
  { apiId: 9_000_015, home: 'liverpool', away: 'manCity',   stadium: 'anfield',       date: daysFromNow(10, '16:30') },
  { apiId: 9_000_016, home: 'liverpool', away: 'arsenal',   stadium: 'anfield',       date: daysFromNow(37, '14:00') },

  // Newcastle matches
  { apiId: 9_000_011, home: 'newcastle', away: 'manUtd',    stadium: 'stJames',       date: daysFromNow(1, '20:00') },
  { apiId: 9_000_012, home: 'newcastle', away: 'liverpool', stadium: 'stJames',       date: daysFromNow(16, '14:00') },
];

// Same normalization the fixture sync uses — lowercase, no accents
function normalizeCity(city) {
  return city.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

// Finds the league by API id, or creates it
async function getOrCreateLeague() {
  return prisma.league.upsert({
    where: { apiFootballId: LEAGUE.apiFootballId },
    update: {},
    create: {
      ...LEAGUE,
      logoUrl: `https://media.api-sports.io/football/leagues/${LEAGUE.apiFootballId}.png`,
    },
  });
}

// Finds a team by API id, or creates it with its real logo URL
async function getOrCreateTeam(team) {
  return prisma.team.upsert({
    where: { apiFootballId: team.apiFootballId },
    update: {},
    create: {
      ...team,
      logoUrl: `https://media.api-sports.io/football/teams/${team.apiFootballId}.png`,
    },
  });
}

// Finds a stadium by name + city (same key the fixture sync uses), or creates it
async function getOrCreateStadium(stadium) {
  const existing = await prisma.stadium.findFirst({
    where: { name: stadium.name, city: stadium.city },
  });
  if (existing) return existing;

  return prisma.stadium.create({
    data: {
      ...stadium,
      cityNormalized: normalizeCity(stadium.city),
      timezone: 'Europe/London', // all fake fixtures are in England
    },
  });
}

async function seed() {
  console.log('Seeding test upcoming matches...\n');

  // Step 1: make sure the league, teams, and stadiums exist, and remember their DB ids
  const league = await getOrCreateLeague();

  const teamIds = {};
  for (const [key, team] of Object.entries(TEAMS)) {
    teamIds[key] = (await getOrCreateTeam(team)).id;
  }

  const stadiumIds = {};
  for (const [key, stadium] of Object.entries(STADIUMS)) {
    stadiumIds[key] = (await getOrCreateStadium(stadium)).id;
  }

  // Step 2: create the fake fixtures
  let created = 0;
  let skipped = 0;

  for (const f of FAKE_FIXTURES) {
    // Check if this fake fixture already exists (safe to re-run)
    const existing = await prisma.match.findUnique({
      where: { apiFootballId: f.apiId },
    });
    if (existing) {
      skipped++;
      continue;
    }

    await prisma.match.create({
      data: {
        apiFootballId: f.apiId,
        leagueId:      league.id,
        homeTeamId:    teamIds[f.home],
        awayTeamId:    teamIds[f.away],
        stadiumId:     stadiumIds[f.stadium],
        matchDate:     new Date(f.date),
        status:        'NS', // Not Started — required by the search endpoint
      },
    });
    created++;
  }

  console.log(`Done. Created: ${created}, Skipped (already existed): ${skipped}`);
  console.log('\nTest these cities:  london  manchester  liverpool  newcastle upon tyne');

  // Suggest a date range that covers all the fake fixtures (today → 7 weeks ahead)
  const from = daysFromNow(0, '00:00').slice(0, 10);
  const to = daysFromNow(49, '00:00').slice(0, 10);
  console.log(`Date range example: from=${from}&to=${to}\n`);
}

async function clean() {
  // Remove all fake fixtures (apiFootballId >= 9_000_000)
  const deleted = await prisma.match.deleteMany({
    where: { apiFootballId: { gte: 9_000_000 } },
  });
  console.log(`Cleaned up ${deleted.count} test matches.`);
}

const isClean = process.argv.includes('--clean');
(isClean ? clean() : seed())
  .catch(console.error)
  .finally(() => prisma.$disconnect());
