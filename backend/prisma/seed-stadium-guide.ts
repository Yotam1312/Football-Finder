/**
 * Stadium Guide Tab Content Seed Script (Phase 26)
 *
 * Fills the Matchday Guide, Food & Drink, and Stadium Rules tabs for 2 stadiums:
 *   - Emirates Stadium (Arsenal, London)
 *   - Anfield (Liverpool)
 *
 * This is DEMO content — realistic enough to show the tab layouts, but not
 * checked against the clubs' official policies. Replace it with verified
 * information (each club publishes its ground regulations and bag policy)
 * before launch.
 *
 * Idempotent: safe to re-run. Matches by partial name, like seed-stadium-transport.ts.
 *
 * Run from backend/ directory:
 *   npm run seed:stadium-guide
 */

import 'dotenv/config'; // Load DATABASE_URL from backend/.env
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Rules most UK grounds share — reused by both stadiums below to keep the file short
const COMMON_PROHIBITED_ITEMS = [
  'Flares and smoke bombs',
  'Glass bottles',
  'Alcohol brought from outside',
  'Large flags and poles',
  'Laser pens',
  'Drones',
  'Umbrellas (large)',
  'Professional cameras',
  'Air horns and musical instruments',
];

const stadiumData = [
  {
    nameContains: 'Emirates',
    data: {
      matchdayGuide: {
        timeline: [
          { time: '-3h', title: 'Pre-match pubs', description: 'Fans gather in the pubs along Holloway Road and Blackstock Road.' },
          { time: '-2h', title: 'Turnstiles open', description: 'Gates open 90 minutes to 2 hours before kick-off. Queues build after -1h.' },
          { time: '-1h', title: 'Find your seat', description: 'Grab food on the concourse before the rush and watch the warm-ups.' },
          { time: '0h', title: 'Kick-off', description: 'Be in your seat 15 minutes early for the walk-out.' },
          { time: '+2h', title: 'Getting home', description: 'Arsenal station is exit-only after the match — Highbury & Islington is quicker.' },
        ],
        proTips: [
          { title: 'Download the App', description: 'Tickets are digital — add them to your phone wallet before you leave the hotel.' },
          { title: 'Cashless Stadium', description: 'All kiosks are card or phone payment only. Bring a contactless card.' },
        ],
      },
      foodAndDrink: {
        insideStadium: [
          { category: 'food', name: 'Pies & hot food', description: 'Steak, chicken, and veggie pies at every concourse.', price: '£5–7' },
          { category: 'drinks', name: 'Beer & soft drinks', description: 'Alcohol is not allowed in view of the pitch.', price: '£6–7' },
          { category: 'snacks', name: 'Snacks', description: 'Crisps, chocolate, and sweets.', price: '£2–3' },
          { category: 'vegetarian', name: 'Vegan options', description: 'Plant-based pie and burger at most kiosks.', price: '£6' },
          { category: 'coffee', name: 'Hot drinks', description: 'Tea, coffee, and hot chocolate — popular at winter games.', price: '£3' },
        ],
        nearby: [
          { name: 'The Tollington Arms', type: 'Pub', description: 'Busy home-fan pub, gets packed early.', distance: '5 min walk' },
          { name: 'The Twelve Pins', type: 'Pub', description: 'Big screens and a friendly crowd.', distance: '8 min walk' },
          { name: 'Holloway Road takeaways', type: 'Street food', description: 'Cheap and quick — chicken, kebabs, and chips.', distance: '5 min walk' },
        ],
      },
      stadiumRules: {
        bagPolicy: [
          { item: 'Bags up to A4 size', allowed: true },
          { item: 'Clear plastic bags', allowed: true },
          { item: 'Backpacks', allowed: false },
          { item: 'Suitcases and large bags', allowed: false },
        ],
        prohibitedItems: COMMON_PROHIBITED_ITEMS,
        importantPolicies: [
          'Bags are searched at the turnstiles — allow extra time.',
          'There is no bag storage at the ground.',
          'Persistent standing is not allowed in seated areas.',
        ],
      },
    },
  },
  {
    nameContains: 'Anfield',
    data: {
      matchdayGuide: {
        timeline: [
          { time: '-3h', title: 'Fan zone & pubs', description: 'The Albert and The Sandon fill up early on matchdays.' },
          { time: '-2h', title: 'Turnstiles open', description: 'Most gates open 2 hours before kick-off.' },
          { time: '-30m', title: 'Sing along', description: 'Be in your seat for You\'ll Never Walk Alone before kick-off.' },
          { time: '0h', title: 'Kick-off', description: 'Enjoy the match!' },
          { time: '+1h', title: 'Getting home', description: 'Matchday buses run to the city centre — expect queues.' },
        ],
        proTips: [
          { title: 'Download the App', description: 'Season and match tickets are on your phone — check before you travel.' },
          { title: 'Cashless Stadium', description: 'Card and phone payments only inside the ground.' },
        ],
      },
      foodAndDrink: {
        insideStadium: [
          { category: 'food', name: 'Scouse pie', description: 'A local favourite at the main stand kiosks.', price: '£5' },
          { category: 'drinks', name: 'Beer & soft drinks', price: '£6' },
          { category: 'snacks', name: 'Snacks', description: 'Crisps and sweets.', price: '£2' },
          { category: 'coffee', name: 'Hot drinks', price: '£3' },
        ],
        nearby: [
          { name: 'The Albert', type: 'Pub', description: 'Next to the Kop — classic matchday atmosphere.', distance: '2 min walk' },
          { name: 'The Sandon', type: 'Pub', description: 'Where the club was founded, big beer garden.', distance: '5 min walk' },
        ],
      },
      stadiumRules: {
        bagPolicy: [
          { item: 'Bags up to A4 size', allowed: true },
          { item: 'Backpacks', allowed: false },
          { item: 'Large bags', allowed: false },
        ],
        prohibitedItems: COMMON_PROHIBITED_ITEMS,
        importantPolicies: [
          'All bags are searched on entry.',
          'There is no bag drop at the stadium.',
        ],
      },
    },
  },
];

async function main() {
  console.log('Seeding stadium guide tab content...');

  for (const entry of stadiumData) {
    // Find the stadium by partial name match (case-insensitive)
    const stadium = await prisma.stadium.findFirst({
      where: {
        name: { contains: entry.nameContains, mode: 'insensitive' },
      },
    });

    if (!stadium) {
      console.log(`  Skipped: no stadium found matching "${entry.nameContains}"`);
      continue;
    }

    await prisma.stadium.update({
      where: { id: stadium.id },
      data: entry.data,
    });

    console.log(`  Updated: ${stadium.name} (id=${stadium.id})`);
  }

  console.log('Done.');
}

main()
  .catch(err => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
