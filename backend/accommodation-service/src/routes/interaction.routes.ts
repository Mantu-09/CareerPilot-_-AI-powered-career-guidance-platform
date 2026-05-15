import { Router } from 'express';
import * as inquiryController from '../controllers/inquiry.controller';

const router = Router();

// ============================================
// INQUIRY ROUTES
// ============================================
router.post('/inquiries', inquiryController.createInquiry);
router.get('/inquiries/student/:studentId', inquiryController.getStudentInquiries);
router.get('/inquiries/owner/:ownerId', inquiryController.getOwnerInquiries);
router.post('/inquiries/:id/respond', inquiryController.respondToInquiry);
router.delete('/inquiries/:id', inquiryController.deleteInquiry);

// ============================================
// WISHLIST ROUTES
// ============================================
router.post('/wishlist', inquiryController.addToWishlist);
router.delete('/wishlist/:studentId/:propertyId', inquiryController.removeFromWishlist);
router.get('/wishlist/:studentId', inquiryController.getWishlist);
router.get('/wishlist/:studentId/:propertyId/check', inquiryController.checkWishlist);

// ============================================
// REVIEW ROUTES
// ============================================
router.post('/reviews', inquiryController.createReview);
router.get('/reviews/property/:propertyId', inquiryController.getPropertyReviews);
router.get('/reviews/user/:studentId', inquiryController.getUserReviews);
router.delete('/reviews/:id', inquiryController.deleteReview);
router.put('/reviews/:id', inquiryController.updateReview);
router.post('/reviews/:id/helpful', inquiryController.markReviewHelpful);
router.post('/reviews/:id/respond', inquiryController.respondToReview);

export default router;
