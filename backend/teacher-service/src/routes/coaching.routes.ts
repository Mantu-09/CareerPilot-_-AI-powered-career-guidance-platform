import { Router } from 'express';
import {
  searchCoachingInstitutes,
  getCoachingInstituteById,
  getCoachingCities,
} from '../controllers/coaching.controller';

const router = Router();

// Public routes
router.get('/search', searchCoachingInstitutes);
router.get('/cities', getCoachingCities);
router.get('/:id', getCoachingInstituteById);

export default router;
