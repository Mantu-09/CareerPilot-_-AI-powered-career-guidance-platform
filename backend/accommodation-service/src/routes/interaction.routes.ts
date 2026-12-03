import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as inquiryController from '../controllers/inquiry.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

const reviewWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many review submissions. Please try again later.' },
});

const reviewReportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many moderation reports from this address.' },
});

// ============================================
// INQUIRY ROUTES
// ============================================
// Read-only lookup (owner/admin see full inquiries; unauthenticated callers get sanitized view)
router.get('/inquiries/owner/:ownerId', optionalAuth, inquiryController.getOwnerInquiries);

// All write operations require authentication
router.post('/inquiries', authenticate, inquiryController.createInquiry);
router.get('/inquiries/student/:studentId', authenticate, inquiryController.getStudentInquiries);
router.post('/inquiries/:id/respond', authenticate, inquiryController.respondToInquiry);
router.delete('/inquiries/:id', authenticate, inquiryController.deleteInquiry);

// ============================================
// WISHLIST ROUTES — all require auth
// ============================================
router.post('/wishlist', authenticate, inquiryController.addToWishlist);
router.delete('/wishlist/:studentId/:propertyId', authenticate, inquiryController.removeFromWishlist);
router.get('/wishlist/:studentId', authenticate, inquiryController.getWishlist);
router.get('/wishlist/:studentId/:propertyId/check', authenticate, inquiryController.checkWishlist);

// ============================================
// REVIEW ROUTES
// ============================================
// Public read — listing pages show reviews
router.get('/reviews/property/:propertyId', optionalAuth, inquiryController.getPropertyReviews);

// Write operations require authentication
router.post('/reviews', reviewWriteLimiter, authenticate, inquiryController.createReview);
router.get('/reviews/user/:studentId', authenticate, inquiryController.getUserReviews);
router.delete('/reviews/:id', authenticate, inquiryController.deleteReview);
router.put('/reviews/:id', reviewWriteLimiter, authenticate, inquiryController.updateReview);
router.post('/reviews/:id/helpful', authenticate, inquiryController.markReviewHelpful);
router.post('/reviews/:id/respond', authenticate, inquiryController.respondToReview);
router.post('/reviews/:id/report', reviewReportLimiter, inquiryController.reportReview);

export default router;
