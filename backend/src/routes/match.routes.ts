import express from 'express';
import * as matchController from '../controllers/match.controller';

const router = express.Router();

// GET /api/matches/search?city=london&from=2026-04-01&to=2026-04-30
router.get('/search', matchController.searchMatches);

// GET /api/matches/multi-search?city=london&from=...&to=...&city=madrid&from=...&to=...
// Multi-Game trip search — one city + date range per leg, results grouped per leg.
// Must be registered before '/:id' so "multi-search" isn't treated as a match id.
router.get('/multi-search', matchController.multiSearchMatches);

// GET /api/matches/:id
router.get('/:id', matchController.getMatchById);

export default router;
