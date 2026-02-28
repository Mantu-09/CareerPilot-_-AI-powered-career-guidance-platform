import { Router } from 'express';
import {
  searchTeachers,
  getTeacherById,
  createTeacher,
  getCities,
} from '../controllers/teacher.controller';
import { getPublicPromotions } from '../controllers/promotion.controller';

const router = Router();

// Public routes
router.get('/search', searchTeachers);
router.get('/cities', getCities);
router.get('/:id', getTeacherById);
router.get('/:id/promotions', getPublicPromotions);
router.post('/', createTeacher);

export default router;
