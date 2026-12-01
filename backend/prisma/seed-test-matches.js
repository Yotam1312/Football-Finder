/**
 * seed-test-matches.js
 *
 * Inserts fake upcoming (status=NS) matches into the DB for development/testing.
 * Uses real teams, leagues, and stadiums already in the DB so the search and
 * match detail pages render with real logos and names.
 *
 * Run with:  node prisma/seed-test-matches.js
 * Remove with: node prisma/seed-test-matches.js --clean
 *
 * Fixtures that already exist are skipped, so to refresh the dates run --clean first.
 *
 * apiFootballId values start at 9_000_000 to avoid colliding with real data.
 */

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

// Fake upcoming fixtures — dates are relative to today (see daysFromNow above)
// Each entry maps to real DB IDs found in the database.
//
// Stadium IDs and their cities:
//   1  = Old Trafford       (manchester)
//   3  = St. James' Park    (newcastle upon tyne)
//   4  = Emirates Stadium   (london)
//   5  = Goodison Park      (liverpool)
//   7  = London Stadium     (london)
//   9  = Stamford Bridge    (london)
//  11  = Anfield            (liverpool)      -- fetched dynamically below
//  21  = Etihad Stadium     (manchester)     -- fetched dynamically below
//
// Team IDs:
//   1=Man Utd  4=Liverpool  7=Arsenal  9=Everton  13=West Ham
//   14=Aston Villa  17=Chelsea  18=Man City  5=Newcastle  20=Tottenham

const FAKE_FIXTURES = [
  // London matches
  { apiId: 9_000_001, leagueId: 1, home: 7,  away: 20, stadiumId: 4,  date: daysFromNow(3, '15:00') }, // Arsenal vs Tottenham
  { apiId: 9_000_002, leagueId: 1, home: 17, away: 14, stadiumId: 9,  date: daysFromNow(3, '17:30') }, // Chelsea vs Aston Villa
  { apiId: 9_000_003, leagueId: 1, home: 13, away: 4,  stadiumId: 7,  date: daysFromNow(10, '15:00') }, // West Ham vs Liverpool
  { apiId: 9_000_004, leagueId: 1, home: 7,  away: 17, stadiumId: 4,  date: daysFromNow(17, '14:00') }, // Arsenal vs Chelsea
  { apiId: 9_000_005, leagueId: 1, home: 13, away: 1,  stadiumId: 7,  date: daysFromNow(24, '14:00') }, // West Ham vs Man Utd

  // Manchester matches
  { apiId: 9_000_006, leagueId: 1, home: 1,  away: 7,  stadiumId: 1,  date: daysFromNow(2, '15:00') }, // Man Utd vs Arsenal
  { apiId: 9_000_007, leagueId: 1, home: 1,  away: 4,  stadiumId: 1,  date: daysFromNow(30, '14:00') }, // Man Utd vs Liverpool
  { apiId: 9_000_008, leagueId: 1, home: 1,  away: 20, stadiumId: 1,  date: daysFromNow(44, '14:00') }, // Man Utd vs Tottenham

  // Liverpool matches
  { apiId: 9_000_009, leagueId: 1, home: 9,  away: 7,  stadiumId: 5,  date: daysFromNow(9, '15:00') }, // Everton vs Arsenal
  { apiId: 9_000_010, leagueId: 1, home: 9,  away: 17, stadiumId: 5,  date: daysFromNow(23, '14:00') }, // Everton vs Chelsea

  // Newcastle matches
  { apiId: 9_000_011, leagueId: 1, home: 5,  away: 1,  stadiumId: 3,  date: daysFromNow(1, '20:00') }, // Newcastle vs Man Utd
  { apiId: 9_000_012, leagueId: 1, home: 5,  away: 4,  stadiumId: 3,  date: daysFromNow(16, '14:00') }, // Newcastle vs Liverpool
];

async function getOrCreateEtihadStadium() {
  // Etihad may or may not be in the DB — create it if missing
  let stadium = await prisma.stadium.findFirst({
    where: { name: 'Etihad Stadium' },
  });
  if (!stadium) {
    stadium = await prisma.stadium.create({
      data: {
        name: 'Etihad Stadium',
        city: 'Manchester',
        cityNormalized: 'manchester',
        timezone: 'Europe/London',
      },
    });
    console.log('Created Etihad Stadium (id:', stadium.id, ')');
  }
  return stadium;
}

async function getOrCreateAnfield() {
  let stadium = await prisma.stadium.findFirst({
    where: { name: 'Anfield' },
  });
  if (!stadium) {
    stadium = await prisma.stadium.create({
      data: {
        name: 'Anfield',
        city: 'Liverpool',
        cityNormalized: 'liverpool',
        timezone: 'Europe/London',
      },
    });
    console.log('Created Anfield (id:', stadium.id, ')');
  }
  return stadium;
}

async function seed() {
  console.log('Seeding test upcoming matches...\n');

  // Ensure Etihad and Anfield exist so we can add Man City and Liverpool home games
  const etihad = await getOrCreateEtihadStadium();
  const anfield = await getOrCreateAnfield();

  // Extra Man City and Liverpool home fixtures using the stadiums above
  const extraFixtures = [
    { apiId: 9_000_013, leagueId: 1, home: 18, away: 7,  stadiumId: etihad.id, date: daysFromNow(3, '16:30') }, // Man City vs Arsenal
    { apiId: 9_000_014, leagueId: 1, home: 18, away: 4,  stadiumId: etihad.id, date: daysFromNow(31, '14:00') }, // Man City vs Liverpool
    { apiId: 9_000_015, leagueId: 1, home: 4,  away: 18, stadiumId: anfield.id, date: daysFromNow(10, '16:30') }, // Liverpool vs Man City
    { apiId: 9_000_016, leagueId: 1, home: 4,  away: 7,  stadiumId: anfield.id, date: daysFromNow(37, '14:00') }, // Liverpool vs Arsenal
  ];

  const allFixtures = [...FAKE_FIXTURES, ...extraFixtures];
  let created = 0;
  let skipped = 0;

  for (const f of allFixtures) {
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
        leagueId:      f.leagueId,
        homeTeamId:    f.home,
        awayTeamId:    f.away,
        stadiumId:     f.stadiumId,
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
