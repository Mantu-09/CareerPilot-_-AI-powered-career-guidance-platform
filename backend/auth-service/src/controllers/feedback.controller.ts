/**
 * Feedback Controller
 *
 * Handles CRUD for platform feedback/reviews.
 * - GET  /api/v1/feedback         → public list (paginated, filtered, sorted)
 * - GET  /api/v1/feedback/stats   → public stats (avg rating, total)
 * - POST /api/v1/feedback         → create (auth required)
 * - PUT  /api/v1/feedback/:id     → update (owner only)
 * - DELETE /api/v1/feedback/:id   → delete (owner only)
 * - POST /api/v1/feedback/:id/helpful → toggle helpful (auth required, non-owner)
 */

import { Request, Response } from 'express';
import { Op, fn, col, literal } from 'sequelize';
import Feedback from '../models/Feedback.model';
import FeedbackHelpful from '../models/FeedbackHelpful.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import { normalizeReportPayload, validateUgcText } from '../utils/ugcModeration';

// ─── GET /api/v1/feedback ─────────────────────────────────────────────────────
export const getAllFeedback = async (req: Request, res: Response) => {
  try {
    const {
      category,
      sort = 'newest',
      page = '1',
      limit = '12',
      userId,        // optional: filter by a specific user's reviews
    } = req.query as Record<string, string>;

    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit) || 12);
    const offset   = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {};
    if (category && category !== 'all') where.category = category;
    if (userId) where.user_id = userId;

    // Sort order
    const orderMap: Record<string, any[]> = {
      newest:  [['created_at', 'DESC']],
      highest: [['rating', 'DESC'], ['created_at', 'DESC']],
      helpful: [['helpful_count', 'DESC'], ['created_at', 'DESC']],
    };
    const order = orderMap[sort] || orderMap.newest;

    const { count, rows } = await Feedback.findAndCountAll({
      where,
      order,
      limit: limitNum,
      offset,
    });

    // Get helpful_by for each feedback (which userIds marked each as helpful)
    const feedbackIds = rows.map(f => f.id);
    const helpfulRows = feedbackIds.length
      ? await FeedbackHelpful.findAll({ where: { feedback_id: { [Op.in]: feedbackIds } } })
      : [];

    // Build helpful map
    const helpfulMap: Record<string, string[]> = {};
    helpfulRows.forEach(h => {
      if (!helpfulMap[h.feedback_id]) helpfulMap[h.feedback_id] = [];
      helpfulMap[h.feedback_id].push(h.user_id);
    });

    const data = rows.map(f => ({
      id:           f.id,
      // userId intentionally omitted from public response — prevents internal UUID enumeration
      userName:     f.user_name,
      userRole:     f.user_role,
      rating:       f.rating,
      title:        f.title,
      message:      f.message,
      category:     f.category,
      helpfulCount: f.helpful_count,
      // helpfulBy user ID array intentionally omitted — exposes private user UUIDs at scale
      // Frontend should use helpfulCount + per-item POST to check/toggle helpful status
      createdAt:    f.created_at,
      updatedAt:    f.updated_at,
    }));

    return res.json({
      success: true,
      data,
      pagination: {
        total:       count,
        page:        pageNum,
        limit:       limitNum,
        totalPages:  Math.ceil(count / limitNum),
        hasMore:     pageNum * limitNum < count,
      },
    });
  } catch (err) {
    logger.error('getAllFeedback error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch feedback' });
  }
};

// ─── GET /api/v1/feedback/stats ───────────────────────────────────────────────
export const getFeedbackStats = async (_req: Request, res: Response) => {
  try {
    const total = await Feedback.count();
    const avgResult = await Feedback.findOne({
      attributes: [[fn('AVG', col('rating')), 'avgRating']],
      raw: true,
    }) as any;

    const avgRating = avgResult?.avgRating
      ? Math.round(parseFloat(avgResult.avgRating) * 10) / 10
      : 0;

    // Rating distribution
    const distribution = await Promise.all([5, 4, 3, 2, 1].map(async r => ({
      stars: r,
      count: await Feedback.count({ where: { rating: r } }),
    })));

    return res.json({ success: true, data: { total, avgRating, distribution } });
  } catch (err) {
    logger.error('getFeedbackStats error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
};

// ─── POST /api/v1/feedback ────────────────────────────────────────────────────
export const createFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { rating, title, message, category, userName, userRole } = req.body;

    // Validation
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    if (!title || title.trim().length < 5)
      return res.status(400).json({ success: false, message: 'Title must be at least 5 characters' });
    if (!message || message.trim().length < 20)
      return res.status(400).json({ success: false, message: 'Review must be at least 20 characters' });
    if (!['general','teachers','counselors','colleges','accommodation','ai-guide','jobs','study-tools'].includes(category))
      return res.status(400).json({ success: false, message: 'Invalid category' });

    const titleCheck = validateUgcText(title, 'Title', { minLength: 5, maxUrls: 0 });
    if (!titleCheck.ok) {
      return res.status(400).json({ success: false, message: titleCheck.reason });
    }
    const msgCheck = validateUgcText(message, 'Review message', { minLength: 20, maxUrls: 1 });
    if (!msgCheck.ok) {
      return res.status(400).json({ success: false, message: msgCheck.reason });
    }

    const feedback = await Feedback.create({
      user_id:   userId,
      user_name: (userName || 'Anonymous').substring(0, 120),
      user_role: (userRole || req.user?.role || 'student').substring(0, 50),
      rating:    parseInt(rating),
      title:     title.trim().substring(0, 150),
      message:   message.trim(),
      category,
    });

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: {
        id:           feedback.id,
        userId:       feedback.user_id,
        userName:     feedback.user_name,
        userRole:     feedback.user_role,
        rating:       feedback.rating,
        title:        feedback.title,
        message:      feedback.message,
        category:     feedback.category,
        helpfulCount: 0,
        helpfulBy:    [],
        createdAt:    feedback.created_at,
        updatedAt:    feedback.updated_at,
      },
    });
  } catch (err) {
    logger.error('createFeedback error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create review' });
  }
};

// ─── PUT /api/v1/feedback/:id ─────────────────────────────────────────────────
export const updateFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const feedback = await Feedback.findByPk(id);
    if (!feedback) return res.status(404).json({ success: false, message: 'Review not found' });
    if (feedback.user_id !== userId)
      return res.status(403).json({ success: false, message: 'You can only edit your own reviews' });

    const { rating, title, message, category } = req.body;

    if (rating !== undefined && (rating < 1 || rating > 5))
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    if (title !== undefined && title.trim().length < 5)
      return res.status(400).json({ success: false, message: 'Title must be at least 5 characters' });
    if (message !== undefined && message.trim().length < 20)
      return res.status(400).json({ success: false, message: 'Review must be at least 20 characters' });

    if (title !== undefined) {
      const titleCheck = validateUgcText(title, 'Title', { minLength: 5, maxUrls: 0 });
      if (!titleCheck.ok) return res.status(400).json({ success: false, message: titleCheck.reason });
    }
    if (message !== undefined) {
      const msgCheck = validateUgcText(message, 'Review message', { minLength: 20, maxUrls: 1 });
      if (!msgCheck.ok) return res.status(400).json({ success: false, message: msgCheck.reason });
    }

    await feedback.update({
      ...(rating   !== undefined && { rating:   parseInt(rating) }),
      ...(title    !== undefined && { title:    title.trim().substring(0, 150) }),
      ...(message  !== undefined && { message:  message.trim() }),
      ...(category !== undefined && { category }),
    });

    return res.json({ success: true, message: 'Review updated', data: feedback });
  } catch (err) {
    logger.error('updateFeedback error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update review' });
  }
};

// ─── DELETE /api/v1/feedback/:id ──────────────────────────────────────────────
export const deleteFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const feedback = await Feedback.findByPk(id);
    if (!feedback) return res.status(404).json({ success: false, message: 'Review not found' });
    if (feedback.user_id !== userId)
      return res.status(403).json({ success: false, message: 'You can only delete your own reviews' });

    // Delete helpful records first (cascade should handle this, but explicit is safer)
    await FeedbackHelpful.destroy({ where: { feedback_id: id } });
    await feedback.destroy();

    return res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    logger.error('deleteFeedback error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete review' });
  }
};

// ─── POST /api/v1/feedback/:id/helpful ───────────────────────────────────────
export const toggleHelpful = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const feedback = await Feedback.findByPk(id);
    if (!feedback) return res.status(404).json({ success: false, message: 'Review not found' });
    if (feedback.user_id === userId)
      return res.status(400).json({ success: false, message: 'You cannot mark your own review as helpful' });

    // Check if already marked
    const existing = await FeedbackHelpful.findOne({
      where: { feedback_id: id, user_id: userId },
    });

    if (existing) {
      // Un-mark helpful
      await existing.destroy();
      await feedback.decrement('helpful_count');
      return res.json({ success: true, helpful: false, helpfulCount: feedback.helpful_count - 1 });
    } else {
      // Mark helpful
      await FeedbackHelpful.create({ feedback_id: id, user_id: userId });
      await feedback.increment('helpful_count');
      return res.json({ success: true, helpful: true, helpfulCount: feedback.helpful_count + 1 });
    }
  } catch (err) {
    logger.error('toggleHelpful error:', err);
    return res.status(500).json({ success: false, message: 'Failed to toggle helpful' });
  }
};

// ─── POST /api/v1/feedback/:id/report ─────────────────────────────────────────
export const reportFeedback = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const parsed = normalizeReportPayload(req.body || {});
    if (!parsed.ok) {
      return res.status(400).json({ success: false, message: parsed.error });
    }

    const feedback = await Feedback.findByPk(id);
    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    logger.warn('[UGC_REPORT][feedback]', {
      feedbackId: id,
      reason: parsed.reason,
      details: parsed.details,
      reporterIp: req.ip,
    });

    return res.status(202).json({
      success: true,
      message: 'Report received for moderation review. Thank you for helping keep student reviews safe.',
    });
  } catch (err) {
    logger.error('reportFeedback error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit report' });
  }
};
