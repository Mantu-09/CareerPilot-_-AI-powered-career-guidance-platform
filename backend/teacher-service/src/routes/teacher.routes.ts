import { Router } from 'express';
import {
  searchTeachers,
  getTeacherById,
  createTeacher,
  getCities,
} from '../controllers/teacher.controller';
import { getPublicPromotions } from '../controllers/promotion.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes — search and browse teachers
router.get('/search', searchTeachers);
router.get('/cities', getCities);
router.get('/:id', getTeacherById);
router.get('/:id/promotions', getPublicPromotions);

// Teacher registration/profile creation requires authentication —
// prevents anonymous actors from creating fake teacher profiles
router.post('/', authenticate, createTeacher);

export default router;
