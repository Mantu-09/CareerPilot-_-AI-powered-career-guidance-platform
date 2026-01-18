import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { TeacherApplication } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

/**
 * Generate unique application number
 */
const generateApplicationNumber = async (): Promise<string> => {
  const count = await TeacherApplication.count();
  return `APP-T-${String(count + 1).padStart(5, '0')}`;
};

/**
 * Get All Teacher Applications
 */
export const getAllApplications = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (status) where.status = status;

    if (search) {
      where[Op.or] = [
        { applicationNumber: { [Op.iLike]: `%${search}%` } },
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows: applications, count: total } = await TeacherApplication.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]],
    });

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error fetching applications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications',
    });
  }
};

/**
 * Get Application by ID
 */
export const getApplicationById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const application = await TeacherApplication.findByPk(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    res.json({
      success: true,
      data: { application },
    });
  } catch (error) {
    logger.error('Error fetching application:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch application',
    });
  }
};

/**
 * Review Teacher Application (Approve/Reject)
 */
export const reviewApplication = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { id } = req.params;
    const { status, reviewNotes } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either approved or rejected',
      });
    }

    const application = await TeacherApplication.findByPk(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    application.status = status;
    application.reviewNotes = reviewNotes;
    application.reviewedById = authReq.user!.userId;
    application.reviewedByName = authReq.user!.email;
    application.reviewedAt = new Date();

    if (status === 'approved') {
      application.approvedAt = new Date();
    } else if (status === 'rejected') {
      application.rejectedAt = new Date();
    }

    await application.save();

    res.json({
      success: true,
      message: `Application ${status} successfully`,
      data: { application },
    });
  } catch (error) {
    logger.error('Error reviewing application:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to review application',
    });
  }
};

/**
 * Update Application Status
 */
export const updateApplicationStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const application = await TeacherApplication.findByPk(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    application.status = status;
    await application.save();

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: { application },
    });
  } catch (error) {
    logger.error('Error updating application status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update application status',
    });
  }
};

/**
 * Get Teacher Application Statistics
 */
export const getApplicationStats = async (req: Request, res: Response) => {
  try {
    const pending = await TeacherApplication.count({ where: { status: 'pending' } });
    const underReview = await TeacherApplication.count({ where: { status: 'under_review' } });
    const approved = await TeacherApplication.count({ where: { status: 'approved' } });
    const rejected = await TeacherApplication.count({ where: { status: 'rejected' } });

    res.json({
      success: true,
      data: {
        pending,
        underReview,
        approved,
        rejected,
        total: pending + underReview + approved + rejected,
      },
    });
  } catch (error) {
    logger.error('Error fetching application stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch application statistics',
    });
  }
};
