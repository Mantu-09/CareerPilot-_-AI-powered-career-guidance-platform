/**
 * College Routes
 * 
 * API routes for college and university management
 */

import { Router } from 'express';
import * as CollegeController from '../controllers/college.controller';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

// ========================
// Public Routes
// ========================

// Get active colleges list
router.get('/public', CollegeController.getActiveColleges);

// Get featured colleges
router.get('/featured', CollegeController.getFeaturedColleges);

// Get top colleges by category
router.get('/top', CollegeController.getTopColleges);

// Get filter options
router.get('/filters', CollegeController.getFilterOptions);

// Compare colleges
router.get('/compare', CollegeController.compareColleges);

// Get college details
router.get('/public/:id', optionalAuth, CollegeController.getCollegeDetails);

// ========================
// Authenticated User Routes
// ========================

// Save college to wishlist
router.post('/:collegeId/save', authenticate, CollegeController.saveCollege);

// Remove college from wishlist
router.delete('/:collegeId/save', authenticate, CollegeController.unsaveCollege);

// Get saved colleges
router.get('/my-wishlist', authenticate, CollegeController.getSavedColleges);

// Submit review
router.post('/:collegeId/review', authenticate, CollegeController.submitReview);

// ========================
// Admin Routes
// ========================

// Get all colleges (admin)
router.get('/admin/all', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.getAllColleges);

// Get college statistics (admin)
router.get('/admin/stats', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.getCollegeStats);

// Get all reviews (admin)
router.get('/admin/reviews', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER, UserRole.MODERATOR), CollegeController.getAllReviews);

// Get college by ID (admin)
router.get('/admin/:id', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.getCollegeById);

// Create new college (admin)
router.post('/admin', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.createCollege);

// Update college (admin)
router.put('/admin/:id', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.updateCollege);

// Delete college (admin)
router.delete('/admin/:id', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN), CollegeController.deleteCollege);

// Toggle featured status (admin)
router.patch('/admin/:id/featured', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.toggleFeatured);

// Verify college (admin)
router.patch('/admin/:id/verify', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN), CollegeController.verifyCollege);

// Course management (admin)
router.get('/admin/:collegeId/courses', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.getCollegeCourses);
router.post('/admin/:collegeId/courses', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.addCourse);
router.put('/admin/courses/:courseId', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.updateCourse);
router.delete('/admin/courses/:courseId', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), CollegeController.deleteCourse);

// Review management (admin)
router.patch('/admin/reviews/:reviewId/status', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER, UserRole.MODERATOR), CollegeController.updateReviewStatus);

export default router;
