/**
 * Stadium Capacity Seed Script (Phase 27)
 *
 * Sets the seating capacity for well-known stadiums so the Stadium Guide hub
 * can show capacity on each card and rank the "Featured Stadiums" (largest first).
 *
 * Figures are approximate public numbers — capacities change with renovations,
 * so double-check them before launch. Stadiums not in the DB are skipped.
 *
 * Idempotent: safe to re-run. Matches by partial name, like seed-stadium-guide.ts.
 *
 * Run from backend/ directory:
 *   npm run seed:stadium-capacity
 */

import 'dotenv/config'; // Load DATABASE_URL from backend/.env
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// nameContains is matched case-insensitively against Stadium.name
const stadiumCapacities = [
  // England (the demo seed creates the first 8)
  { nameContains: 'Old Trafford',      capacity: 74310 },
  { nameContains: 'London Stadium',    capacity: 62500 },
  { nameContains: 'Anfield',           capacity: 61276 },
  { nameContains: 'Emirates',          capacity: 60704 },
  { nameContains: 'Etihad',            capacity: 53400 },
  { nameContains: "St. James",         capacity: 52305 },
  { nameContains: 'Stamford Bridge',   capacity: 40343 },
  { nameContains: 'Goodison',          capacity: 39414 },
  { nameContains: 'Tottenham Hotspur', capacity: 62850 },
  { nameContains: 'Villa Park',        capacity: 42640 },
  { nameContains: 'Wembley',           capacity: 90000 },
  // Rest of Europe — picked up if the API-Football sync has added them
  { nameContains: 'Camp Nou',          capacity: 99354 },
  { nameContains: 'Bernab',            capacity: 83186 }, // "Bernabéu" — accent-safe match
  { nameContains: 'Signal Iduna',      capacity: 81365 },
  { nameContains: 'San Siro',          capacity: 75817 },
  { nameContains: 'Allianz Arena',     capacity: 75024 },
];

async function main() {
  console.log('Seeding stadium capacities...');
  let updated = 0;

  for (const entry of stadiumCapacities) {
    // Find the stadium by partial name match (case-insensitive)
    const stadium = await prisma.stadium.findFirst({
      where: { name: { contains: entry.nameContains, mode: 'insensitive' } },
    });

    if (!stadium) {
      console.log(`  Skipped: no stadium found matching "${entry.nameContains}"`);
      continue;
    }

    await prisma.stadium.update({
      where: { id: stadium.id },
      data: { capacity: entry.capacity },
    });
    console.log(`  ${stadium.name}: ${entry.capacity.toLocaleString('en-GB')}`);
    updated++;
  }

  console.log(`Done — ${updated} stadium(s) updated.`);
}

main()
  .catch(error => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
