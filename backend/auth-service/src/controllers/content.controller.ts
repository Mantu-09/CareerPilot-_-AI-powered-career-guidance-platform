import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Announcement, FAQ, Career } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

/**
 * ============================
 * ANNOUNCEMENTS
 * ============================
 */

/**
 * Get All Announcements
 */
export const getAllAnnouncements = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20, type, isActive, search } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (type) where.type = type;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { content: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows: announcements, count: total } = await Announcement.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [['isPinned', 'DESC'], ['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        announcements,
        pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
      },
    });
  } catch (error) {
    logger.error('Error fetching announcements:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch announcements' });
  }
};

/**
 * Create Announcement
 */
export const createAnnouncement = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { title, content, type, priority, targetAudience, isActive, isPinned, startDate, endDate } = req.body;

    const announcement = await Announcement.create({
      title,
      content,
      type,
      priority,
      targetAudience: targetAudience || ['all'],
      isActive: isActive !== undefined ? isActive : true,
      isPinned: isPinned || false,
      startDate,
      endDate,
      createdById: authReq.user!.userId,
      createdByName: authReq.user!.email,
      viewCount: 0,
    });

    res.status(201).json({ success: true, message: 'Announcement created successfully', data: { announcement } });
  } catch (error) {
    logger.error('Error creating announcement:', error);
    res.status(500).json({ success: false, message: 'Failed to create announcement' });
  }
};

/**
 * Update Announcement
 */
export const updateAnnouncement = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const announcement = await Announcement.findByPk(id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    await announcement.update(updates);

    res.json({ success: true, message: 'Announcement updated successfully', data: { announcement } });
  } catch (error) {
    logger.error('Error updating announcement:', error);
    res.status(500).json({ success: false, message: 'Failed to update announcement' });
  }
};

/**
 * Delete Announcement
 */
export const deleteAnnouncement = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const announcement = await Announcement.findByPk(id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    await announcement.destroy();

    res.json({ success: true, message: 'Announcement deleted successfully' });
  } catch (error) {
    logger.error('Error deleting announcement:', error);
    res.status(500).json({ success: false, message: 'Failed to delete announcement' });
  }
};

/**
 * ============================
 * FAQs
 * ============================
 */

/**
 * Get All FAQs
 */
export const getAllFAQs = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 50, category, isActive, search } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (category) where.category = category;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) {
      where[Op.or] = [
        { question: { [Op.iLike]: `%${search}%` } },
        { answer: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows: faqs, count: total } = await FAQ.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [['order', 'ASC'], ['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        faqs,
        pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
      },
    });
  } catch (error) {
    logger.error('Error fetching FAQs:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch FAQs' });
  }
};

/**
 * Create FAQ
 */
export const createFAQ = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { question, answer, category, tags, order, isActive } = req.body;

    const faq = await FAQ.create({
      question,
      answer,
      category,
      tags: tags || [],
      order: order || 0,
      isActive: isActive !== undefined ? isActive : true,
      viewCount: 0,
      helpfulCount: 0,
      notHelpfulCount: 0,
      createdById: authReq.user!.userId,
      createdByName: authReq.user!.email,
    });

    res.status(201).json({ success: true, message: 'FAQ created successfully', data: { faq } });
  } catch (error) {
    logger.error('Error creating FAQ:', error);
    res.status(500).json({ success: false, message: 'Failed to create FAQ' });
  }
};

/**
 * Update FAQ
 */
export const updateFAQ = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const faq = await FAQ.findByPk(id);
    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }

    await faq.update(updates);

    res.json({ success: true, message: 'FAQ updated successfully', data: { faq } });
  } catch (error) {
    logger.error('Error updating FAQ:', error);
    res.status(500).json({ success: false, message: 'Failed to update FAQ' });
  }
};

/**
 * Delete FAQ
 */
export const deleteFAQ = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const faq = await FAQ.findByPk(id);
    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }

    await faq.destroy();

    res.json({ success: true, message: 'FAQ deleted successfully' });
  } catch (error) {
    logger.error('Error deleting FAQ:', error);
    res.status(500).json({ success: false, message: 'Failed to delete FAQ' });
  }
};

/**
 * ============================
 * CAREERS
 * ============================
 */

/**
 * Get All Careers
 */
export const getAllCareers = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20, category, isActive, isFeatured, search } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (category) where.category = category;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (isFeatured !== undefined) where.isFeatured = isFeatured === 'true';
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows: careers, count: total } = await Career.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [['isFeatured', 'DESC'], ['viewCount', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        careers,
        pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
      },
    });
  } catch (error) {
    logger.error('Error fetching careers:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch careers' });
  }
};

/**
 * Create Career
 */
export const createCareer = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const careerData = req.body;

    const career = await Career.create({
      ...careerData,
      viewCount: 0,
      createdById: authReq.user!.userId,
      createdByName: authReq.user!.email,
    });

    res.status(201).json({ success: true, message: 'Career created successfully', data: { career } });
  } catch (error) {
    logger.error('Error creating career:', error);
    res.status(500).json({ success: false, message: 'Failed to create career' });
  }
};

/**
 * Update Career
 */
export const updateCareer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const career = await Career.findByPk(id);
    if (!career) {
      return res.status(404).json({ success: false, message: 'Career not found' });
    }

    await career.update(updates);

    res.json({ success: true, message: 'Career updated successfully', data: { career } });
  } catch (error) {
    logger.error('Error updating career:', error);
    res.status(500).json({ success: false, message: 'Failed to update career' });
  }
};

/**
 * Delete Career
 */
export const deleteCareer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const career = await Career.findByPk(id);
    if (!career) {
      return res.status(404).json({ success: false, message: 'Career not found' });
    }

    await career.destroy();

    res.json({ success: true, message: 'Career deleted successfully' });
  } catch (error) {
    logger.error('Error deleting career:', error);
    res.status(500).json({ success: false, message: 'Failed to delete career' });
  }
};
