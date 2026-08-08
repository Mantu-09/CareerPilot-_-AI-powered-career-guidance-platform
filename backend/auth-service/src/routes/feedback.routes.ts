/**
 * Feedback Routes
 * Base: /api/v1/feedback
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  getAllFeedback,
  getFeedbackStats,
  createFeedback,
  updateFeedback,
  deleteFeedback,
  toggleHelpful,
} from '../controllers/feedback.controller';

const router = Router();

// ─── Public routes ────────────────────────────────────────────────────────────
router.get('/',      getAllFeedback);   // GET  /api/v1/feedback
router.get('/stats', getFeedbackStats); // GET  /api/v1/feedback/stats

// ─── Authenticated routes ─────────────────────────────────────────────────────
router.post('/',              authenticate, createFeedback);       // POST   /api/v1/feedback
router.put('/:id',            authenticate, updateFeedback);       // PUT    /api/v1/feedback/:id
router.delete('/:id',         authenticate, deleteFeedback);       // DELETE /api/v1/feedback/:id
router.post('/:id/helpful',   authenticate, toggleHelpful);        // POST   /api/v1/feedback/:id/helpful

export default router;
