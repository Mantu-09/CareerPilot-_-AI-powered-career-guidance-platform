import { Router } from 'express';
import * as searchController from '../controllers/search.controller';
import { optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Search routes
router.get('/', optionalAuth, searchController.searchProperties);
router.get('/suggestions', searchController.getSearchSuggestions);
router.get('/filters', searchController.getFilterOptions);
router.get('/near-college/:collegeId', optionalAuth, searchController.searchNearCollege);

export default router;
