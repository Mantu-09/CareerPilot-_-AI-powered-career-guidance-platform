import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Promotion } from '../models';
import { logger } from '../utils/logger';

// ==================== TEACHER PORTAL CRUD ====================

/**
 * GET /:teacherId/promotions
 * List all promotions for a teacher (portal view)
 */
export const getPromotions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId } = req.params;
    const { type, year, status } = req.query;

    const where: any = { teacherId };
    if (type) where.type = type;
    if (year) where.year = Number(year);
    if (status) where.status = status;

    const promotions = await Promotion.findAll({
      where,
      order: [['year', 'DESC'], ['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: promotions,
      total: promotions.length,
    });
  } catch (error: any) {
    logger.error('Error fetching promotions:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch promotions', error: error.message });
  }
};

/**
 * GET /:teacherId/promotions/:promotionId
 * Get a single promotion by ID
 */
export const getPromotionById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, promotionId } = req.params;

    const promotion = await Promotion.findOne({
      where: { id: promotionId, teacherId },
    });

    if (!promotion) {
      res.status(404).json({ success: false, message: 'Promotion not found' });
      return;
    }

    res.json({ success: true, data: promotion });
  } catch (error: any) {
    logger.error('Error fetching promotion:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch promotion', error: error.message });
  }
};

/**
 * POST /:teacherId/promotions
 * Create a new promotion or success story
 * Enforces max 3 years of success stories
 */
export const createPromotion = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId } = req.params;
    const { title, description, bannerImage, type, year, studentResults, highlights, status, isPublished } = req.body;

    if (!title || !type || !year) {
      res.status(400).json({ success: false, message: 'Title, type, and year are required' });
      return;
    }

    // Enforce max 3 distinct years of success stories per teacher
    if (type === 'success_story') {
      const existingYears = await Promotion.findAll({
        where: { teacherId, type: 'success_story' },
        attributes: ['year'],
        group: ['year'],
        order: [['year', 'DESC']],
      });

      const distinctYears = existingYears.map((p: any) => p.year);
      if (distinctYears.length >= 3 && !distinctYears.includes(Number(year))) {
        res.status(400).json({
          success: false,
          message: 'Maximum 3 years of success stories allowed. Please archive an older year first.',
          existingYears: distinctYears,
        });
        return;
      }
    }

    const promotion = await Promotion.create({
      teacherId,
      title,
      description,
      bannerImage,
      type: type || 'promotion',
      year: Number(year),
      studentResults: studentResults || [],
      highlights,
      status: status || 'active',
      isPublished: isPublished ?? false,
    });

    res.status(201).json({ success: true, data: promotion, message: 'Promotion created successfully' });
  } catch (error: any) {
    logger.error('Error creating promotion:', error);
    res.status(500).json({ success: false, message: 'Failed to create promotion', error: error.message });
  }
};

/**
 * PUT /:teacherId/promotions/:promotionId
 * Update an existing promotion
 */
export const updatePromotion = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, promotionId } = req.params;
    const { title, description, bannerImage, type, year, studentResults, highlights, status, isPublished } = req.body;

    const promotion = await Promotion.findOne({
      where: { id: promotionId, teacherId },
    });

    if (!promotion) {
      res.status(404).json({ success: false, message: 'Promotion not found' });
      return;
    }

    // If changing year for success_story, enforce max 3 years
    if (type === 'success_story' && year && Number(year) !== promotion.year) {
      const existingYears = await Promotion.findAll({
        where: { teacherId, type: 'success_story', id: { [Op.ne]: promotionId } },
        attributes: ['year'],
        group: ['year'],
        order: [['year', 'DESC']],
      });

      const distinctYears = existingYears.map((p: any) => p.year);
      if (distinctYears.length >= 3 && !distinctYears.includes(Number(year))) {
        res.status(400).json({
          success: false,
          message: 'Maximum 3 years of success stories allowed.',
          existingYears: distinctYears,
        });
        return;
      }
    }

    await promotion.update({
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(bannerImage !== undefined && { bannerImage }),
      ...(type !== undefined && { type }),
      ...(year !== undefined && { year: Number(year) }),
      ...(studentResults !== undefined && { studentResults }),
      ...(highlights !== undefined && { highlights }),
      ...(status !== undefined && { status }),
      ...(isPublished !== undefined && { isPublished }),
    });

    res.json({ success: true, data: promotion, message: 'Promotion updated successfully' });
  } catch (error: any) {
    logger.error('Error updating promotion:', error);
    res.status(500).json({ success: false, message: 'Failed to update promotion', error: error.message });
  }
};

/**
 * DELETE /:teacherId/promotions/:promotionId
 * Delete a promotion
 */
export const deletePromotion = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, promotionId } = req.params;

    const promotion = await Promotion.findOne({
      where: { id: promotionId, teacherId },
    });

    if (!promotion) {
      res.status(404).json({ success: false, message: 'Promotion not found' });
      return;
    }

    await promotion.destroy();

    res.json({ success: true, message: 'Promotion deleted successfully' });
  } catch (error: any) {
    logger.error('Error deleting promotion:', error);
    res.status(500).json({ success: false, message: 'Failed to delete promotion', error: error.message });
  }
};

/**
 * PATCH /:teacherId/promotions/:promotionId/publish
 * Toggle publish status
 */
export const togglePublish = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, promotionId } = req.params;

    const promotion = await Promotion.findOne({
      where: { id: promotionId, teacherId },
    });

    if (!promotion) {
      res.status(404).json({ success: false, message: 'Promotion not found' });
      return;
    }

    await promotion.update({ isPublished: !promotion.isPublished });

    res.json({
      success: true,
      data: promotion,
      message: promotion.isPublished ? 'Promotion published' : 'Promotion unpublished',
    });
  } catch (error: any) {
    logger.error('Error toggling publish:', error);
    res.status(500).json({ success: false, message: 'Failed to toggle publish', error: error.message });
  }
};

// ==================== PUBLIC ENDPOINTS (Student-facing) ====================

/**
 * GET /teachers/:id/promotions (public)
 * Returns published promotions & success stories for a teacher
 * Success stories limited to latest 3 years
 */
export const getPublicPromotions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Fetch all published promotions
    const promotions = await Promotion.findAll({
      where: {
        teacherId: id,
        isPublished: true,
        status: 'active',
      },
      order: [['year', 'DESC'], ['createdAt', 'DESC']],
    });

    // Separate promotions and success stories
    const promos = promotions.filter((p: any) => p.type === 'promotion');
    const successStories = promotions.filter((p: any) => p.type === 'success_story');

    // Limit success stories to latest 3 years
    const uniqueYears = [...new Set(successStories.map((s: any) => s.year))].slice(0, 3);
    const filteredStories = successStories.filter((s: any) => uniqueYears.includes(s.year));

    res.json({
      success: true,
      data: {
        promotions: promos,
        successStories: filteredStories,
        years: uniqueYears,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching public promotions:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch promotions', error: error.message });
  }
};
