import 'dotenv/config'; // Must be the very first import — loads .env before anything else reads it
import { runFixtureSync } from './sync.service';
import prisma from '../config/database';

// Runs the fixture + standings sync once from the command line, then exits.
// Same sync the nightly cron job runs — handy for filling a fresh local database.
//
// Run from backend/ directory:
//   npm run sync
runFixtureSync()
  .catch((error) => {
    console.error('[Sync] Manual sync failed:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
