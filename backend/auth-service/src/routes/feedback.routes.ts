/**
 * Feedback Routes
 * Base: /api/v1/feedback
 */

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middleware/auth.middleware';
import {
  getAllFeedback,
  getFeedbackStats,
  createFeedback,
  updateFeedback,
  deleteFeedback,
  toggleHelpful,
  reportFeedback,
} from '../controllers/feedback.controller';

const router = Router();

// Rate limiter for public read endpoints — prevents automated scraping of the
// entire feedback database. 60 requests per 15 minutes per IP is generous for
// legitimate users but tight enough to throttle bots.
const publicReadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
  skip: (req) => req.path === '/health',
});

const ugcWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many review submissions. Please wait before trying again.' },
});

const reportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many content reports from this address. Please try later.' },
});

// ─── Public routes ────────────────────────────────────────────────────────────
router.get('/',      publicReadLimiter, getAllFeedback);   // GET  /api/v1/feedback
router.get('/stats', publicReadLimiter, getFeedbackStats); // GET  /api/v1/feedback/stats
router.post('/:id/report', reportLimiter, reportFeedback); // POST /api/v1/feedback/:id/report

// ─── Authenticated routes ─────────────────────────────────────────────────────
router.post('/',              ugcWriteLimiter, authenticate, createFeedback);       // POST   /api/v1/feedback
router.put('/:id',            ugcWriteLimiter, authenticate, updateFeedback);       // PUT    /api/v1/feedback/:id
router.delete('/:id',         authenticate, deleteFeedback);                        // DELETE /api/v1/feedback/:id
router.post('/:id/helpful',   ugcWriteLimiter, authenticate, toggleHelpful);        // POST   /api/v1/feedback/:id/helpful

export default router;
