/**
 * Home Tutor Routes
 * 
 * API endpoints for home tuition feature
 */

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';
import {
  registerAsTutor,
  getMyTutorProfile,
  updateTutorProfile,
  getPreFillData,
  searchTutors,
  getTutorById,
  requestContact,
  getMyContactRequests,
  updateContactRequestStatus,
  adminGetAllTutors,
  adminGetPendingTutors,
  adminVerifyTutor,
  adminGetTutorStats,
  submitReview,
  getTutorReviews,
  deleteReview,
  reportTutorReview,
} from '../controllers/home-tutor.controller';

const router = Router();

const tutorReviewWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many review submissions. Please try again later.' },
});

const tutorReviewReportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many moderation reports from this address.' },
});

// =====================================================
// PUBLIC ROUTES - Browse Tutors
// =====================================================

// Search verified home tutors (public)
router.get('/search', searchTutors);

// Get tutor profile by ID (public - only approved tutors)
router.get('/profile/:id', getTutorById);

// =====================================================
// AUTHENTICATED USER ROUTES
// =====================================================

// Register as a home tutor
router.post('/register', authenticate, registerAsTutor);

// Get pre-fill data from student profile for tutor registration
router.get('/pre-fill', authenticate, getPreFillData);

// Get my tutor profile
router.get('/my-profile', authenticate, getMyTutorProfile);

// Update my tutor profile
router.put('/my-profile', authenticate, updateTutorProfile);

// Contact request to a tutor
router.post('/contact', authenticate, requestContact);

// =====================================================
// REVIEW ROUTES
// =====================================================

// Get reviews for a tutor (public)
router.get('/:tutorId/reviews', getTutorReviews);

// Submit or update a review (authenticated)
router.post('/:tutorId/reviews', tutorReviewWriteLimiter, authenticate, submitReview);

// Report an abusive or inaccurate review
router.post('/:tutorId/reviews/report', tutorReviewReportLimiter, reportTutorReview);

// Delete own review (authenticated)
router.delete('/:tutorId/reviews', authenticate, deleteReview);

// =====================================================
// TUTOR-SPECIFIC ROUTES (for registered tutors)
// =====================================================

// Get contact requests received (for tutors)
router.get('/contact-requests', authenticate, getMyContactRequests);

// Respond to contact request
router.put('/contact-requests/:requestId', authenticate, updateContactRequestStatus);

// =====================================================
// ADMIN ROUTES
// =====================================================

// Get all tutors (admin)
router.get('/admin/all', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), adminGetAllTutors);

// Get pending tutors for verification
router.get('/admin/pending', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), adminGetPendingTutors);

// Get tutor statistics
router.get('/admin/stats', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), adminGetTutorStats);

// Verify/Approve/Reject tutor
router.put('/admin/:id/verify', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), adminVerifyTutor);

export default router;
