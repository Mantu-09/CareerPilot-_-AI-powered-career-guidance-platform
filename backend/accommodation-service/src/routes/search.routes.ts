import { Router } from 'express';
import * as searchController from '../controllers/search.controller';

const router = Router();

// Search routes
router.get('/', searchController.searchProperties);
router.get('/suggestions', searchController.getSearchSuggestions);
router.get('/filters', searchController.getFilterOptions);
router.get('/near-college/:collegeId', searchController.searchNearCollege);

export default router;
