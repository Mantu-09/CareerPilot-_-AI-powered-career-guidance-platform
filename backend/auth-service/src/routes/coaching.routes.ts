import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';
import {
  // Admin - Coaching Institute
  getAllCoachingInstitutes,
  getCoachingInstituteById,
  createCoachingInstitute,
  updateCoachingInstitute,
  deleteCoachingInstitute,
  toggleCoachingInstituteStatus,
  bulkUpdateCoachingInstitutes,
  bulkDeleteCoachingInstitutes,
  
  // Admin - Courses
  getAllCoachingCourses,
  getCoachingCourseById,
  createCoachingCourse,
  updateCoachingCourse,
  deleteCoachingCourse,
  
  // Admin - Reviews
  getAllCoachingReviews,
  approveCoachingReview,
  rejectCoachingReview,
  deleteCoachingReview,
  
  // Admin - Statistics
  getCoachingStatistics,
  
  // Public APIs
  getPublicCoachingInstitutes,
  getPublicCoachingBySlug,
  getFeaturedCoachingInstitutes,
  getTopCoachingInstitutes,
  getPublicCoachingCourses,
  getPublicCoachingReviews,
  getCoachingFilterOptions,
  
  // User APIs
  submitCoachingReview,
  getSavedCoachingInstitutes,
  toggleSaveCoaching,
  updateSavedCoaching,
} from '../controllers/coaching.controller';

const router = Router();

// ============================================
// PUBLIC ROUTES (No Authentication Required)
// ============================================
router.get('/public', getPublicCoachingInstitutes);
router.get('/public/:slug', getPublicCoachingBySlug);
router.get('/featured', getFeaturedCoachingInstitutes);
router.get('/top', getTopCoachingInstitutes);
router.get('/filters', getCoachingFilterOptions);
router.get('/:coachingId/courses', getPublicCoachingCourses);
router.get('/:coachingId/reviews', getPublicCoachingReviews);

// ============================================
// USER ROUTES (Authentication Required)
// ============================================
router.use(authenticate);

// User wishlist
router.get('/saved', getSavedCoachingInstitutes);
router.post('/:coachingId/save', toggleSaveCoaching);
router.put('/saved/:id', updateSavedCoaching);

// Submit review (user)
router.post('/:coachingId/reviews', submitCoachingReview);

// ============================================
// ADMIN ROUTES (Admin Only)
// ============================================

// Statistics
router.get('/admin/statistics', authorize(UserRole.ADMIN), getCoachingStatistics);

// Coaching Institute CRUD
router.get('/admin', authorize(UserRole.ADMIN), getAllCoachingInstitutes);
router.get('/admin/:id', authorize(UserRole.ADMIN), getCoachingInstituteById);
router.post('/admin', authorize(UserRole.ADMIN), createCoachingInstitute);
router.put('/admin/:id', authorize(UserRole.ADMIN), updateCoachingInstitute);
router.delete('/admin/:id', authorize(UserRole.ADMIN), deleteCoachingInstitute);
router.patch('/admin/:id/toggle', authorize(UserRole.ADMIN), toggleCoachingInstituteStatus);
router.put('/admin/bulk/update', authorize(UserRole.ADMIN), bulkUpdateCoachingInstitutes);
router.delete('/admin/bulk/delete', authorize(UserRole.ADMIN), bulkDeleteCoachingInstitutes);

// Course CRUD
router.get('/admin/courses/all', authorize(UserRole.ADMIN), getAllCoachingCourses);
router.get('/admin/courses/:id', authorize(UserRole.ADMIN), getCoachingCourseById);
router.post('/admin/courses', authorize(UserRole.ADMIN), createCoachingCourse);
router.put('/admin/courses/:id', authorize(UserRole.ADMIN), updateCoachingCourse);
router.delete('/admin/courses/:id', authorize(UserRole.ADMIN), deleteCoachingCourse);

// Review Management
router.get('/admin/reviews/all', authorize(UserRole.ADMIN), getAllCoachingReviews);
router.patch('/admin/reviews/:id/approve', authorize(UserRole.ADMIN), approveCoachingReview);
router.patch('/admin/reviews/:id/reject', authorize(UserRole.ADMIN), rejectCoachingReview);
router.delete('/admin/reviews/:id', authorize(UserRole.ADMIN), deleteCoachingReview);

export default router;
