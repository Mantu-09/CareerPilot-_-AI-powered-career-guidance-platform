import { Router } from 'express';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.middleware';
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
// IMPORTANT: Specific named paths (/public, /featured, /top, /filters) are
// registered BEFORE wildcard paths (/:coachingId/*) to prevent wildcard
// shadowing. Admin routes under /admin/* are registered after router.use(authenticate)
// so they can never be reached via the public wildcards.
router.get('/public', optionalAuth, getPublicCoachingInstitutes);
router.get('/featured', optionalAuth, getFeaturedCoachingInstitutes);
router.get('/top', optionalAuth, getTopCoachingInstitutes);
router.get('/filters', getCoachingFilterOptions);
router.get('/public/:slug', optionalAuth, getPublicCoachingBySlug);

// ============================================
// USER + ADMIN ROUTES (Authentication Required)
// ============================================
// router.use(authenticate) is placed HERE — before ALL wildcard routes —
// so that /:coachingId/courses and /:coachingId/reviews cannot shadow
// admin routes registered below. Public routes above are already matched
// and returned before this middleware runs.
router.use(authenticate);

// Wildcard public-data routes (served authenticated — same data, but now traceable)
router.get('/:coachingId/courses', getPublicCoachingCourses);
router.get('/:coachingId/reviews', getPublicCoachingReviews);

// User wishlist
router.get('/saved', getSavedCoachingInstitutes);
router.post('/:coachingId/save', toggleSaveCoaching);
router.put('/saved/:id', updateSavedCoaching);

// Submit review (user)
router.post('/:coachingId/reviews', submitCoachingReview);

// ============================================
// ADMIN ROUTES (SUPER_ADMIN, PLATFORM_ADMIN, or ADMIN)
// Destructive operations (bulk delete, delete) require elevated role.
// ============================================

// Statistics
router.get('/admin/statistics', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), getCoachingStatistics);

// Coaching Institute CRUD
router.get('/admin', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), getAllCoachingInstitutes);
router.get('/admin/:id', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), getCoachingInstituteById);
router.post('/admin', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), createCoachingInstitute);
router.put('/admin/:id', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), updateCoachingInstitute);
// Destructive — require SUPER_ADMIN or PLATFORM_ADMIN only
router.delete('/admin/:id', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN), deleteCoachingInstitute);
router.patch('/admin/:id/toggle', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), toggleCoachingInstituteStatus);
router.put('/admin/bulk/update', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), bulkUpdateCoachingInstitutes);
router.delete('/admin/bulk/delete', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN), bulkDeleteCoachingInstitutes);

// Course CRUD
router.get('/admin/courses/all', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), getAllCoachingCourses);
router.get('/admin/courses/:id', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), getCoachingCourseById);
router.post('/admin/courses', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), createCoachingCourse);
router.put('/admin/courses/:id', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), updateCoachingCourse);
router.delete('/admin/courses/:id', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN), deleteCoachingCourse);

// Review Management
router.get('/admin/reviews/all', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), getAllCoachingReviews);
router.patch('/admin/reviews/:id/approve', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), approveCoachingReview);
router.patch('/admin/reviews/:id/reject', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.ADMIN), rejectCoachingReview);
router.delete('/admin/reviews/:id', authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN), deleteCoachingReview);

export default router;
