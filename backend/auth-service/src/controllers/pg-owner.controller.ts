/**
 * PG Owner Controller
 * Handles admin review and management of PG Owner applications
 */

import { Request, Response, NextFunction } from 'express';
import { Op, Sequelize } from 'sequelize';
import { PGOwnerApplication, User } from '../models';
import { logger } from '../utils/logger';
import { UserStatus } from '../types';

/**
 * Get all PG Owner applications with filtering and pagination
 */
export const getAllPGOwnerApplications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      status,
      city,
      pgType,
      search,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (city) {
      where.city = { [Op.iLike]: `%${city}%` };
    }

    if (pgType) {
      where.pgType = pgType;
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { pgName: { [Op.iLike]: `%${search}%` } },
        { applicationNumber: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { rows: applications, count: total } = await PGOwnerApplication.findAndCountAll({
      where,
      order: [[sortBy as string, sortOrder as string]],
      limit: Number(limit),
      offset,
    });

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error fetching PG owner applications:', error);
    next(error);
  }
};

/**
 * Get single PG Owner application by ID
 */
export const getPGOwnerApplicationById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const application = await PGOwnerApplication.findByPk(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'PG Owner application not found',
      });
    }

    res.json({
      success: true,
      data: application,
    });
  } catch (error) {
    logger.error('Error fetching PG owner application:', error);
    next(error);
  }
};

/**
 * Review PG Owner application (approve/reject)
 * On approval, creates a verified PG listing
 */
export const reviewPGOwnerApplication = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { action, reviewNotes } = req.body;
    const adminUser = (req as any).user;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Must be "approve" or "reject"',
      });
    }

    const application = await PGOwnerApplication.findByPk(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'PG Owner application not found',
      });
    }

    if (application.status !== 'pending' && application.status !== 'under_review') {
      return res.status(400).json({
        success: false,
        message: `Application has already been ${application.status}`,
      });
    }

    const now = new Date();

    if (action === 'approve') {
      await application.update({
        status: 'approved',
        reviewNotes,
        reviewedById: adminUser?.id,
        reviewedByName: adminUser?.email || 'Admin',
        reviewedAt: now,
        approvedAt: now,
      });

      // Update user's pgOwnerVerified status
      await User.update(
        { pgOwnerVerified: true, status: UserStatus.ACTIVE },
        { where: { id: application.userId } }
      );

      // TODO: Create verified PG listing in accommodation-service
      // For now, the PG owner can add PGs manually after verification
      
      logger.info(`PG Owner application ${application.applicationNumber} approved by ${adminUser?.email}`);

      res.json({
        success: true,
        message: 'PG Owner application approved successfully',
        data: application,
      });
    } else {
      await application.update({
        status: 'rejected',
        reviewNotes,
        reviewedById: adminUser?.id,
        reviewedByName: adminUser?.email || 'Admin',
        reviewedAt: now,
        rejectedAt: now,
      });

      logger.info(`PG Owner application ${application.applicationNumber} rejected by ${adminUser?.email}`);

      res.json({
        success: true,
        message: 'PG Owner application rejected',
        data: application,
      });
    }
  } catch (error) {
    logger.error('Error reviewing PG owner application:', error);
    next(error);
  }
};

/**
 * Update PG Owner application status
 */
export const updatePGOwnerApplicationStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, reviewNotes } = req.body;
    const adminUser = (req as any).user;

    const validStatuses = ['pending', 'under_review', 'approved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    const application = await PGOwnerApplication.findByPk(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'PG Owner application not found',
      });
    }

    const updateData: any = {
      status,
      reviewNotes,
      reviewedById: adminUser?.id,
      reviewedByName: adminUser?.email || 'Admin',
      reviewedAt: new Date(),
    };

    if (status === 'approved') {
      updateData.approvedAt = new Date();
      // Update user's pgOwnerVerified status
      await User.update(
        { pgOwnerVerified: true, status: UserStatus.ACTIVE },
        { where: { id: application.userId } }
      );
    } else if (status === 'rejected') {
      updateData.rejectedAt = new Date();
      // Reset user's pgOwnerVerified status if rejected
      await User.update(
        { pgOwnerVerified: false },
        { where: { id: application.userId } }
      );
    }

    await application.update(updateData);

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: application,
    });
  } catch (error) {
    logger.error('Error updating PG owner application status:', error);
    next(error);
  }
};

/**
 * Get PG Owner application statistics
 */
export const getPGOwnerApplicationStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await PGOwnerApplication.findAll({
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
      ],
      group: ['status'],
      raw: true,
    });

    const formattedStats = {
      pending: 0,
      approved: 0,
      rejected: 0,
      under_review: 0,
      total: 0,
    };

    stats.forEach((stat: any) => {
      formattedStats[stat.status as keyof typeof formattedStats] = parseInt(stat.count);
      formattedStats.total += parseInt(stat.count);
    });

    res.json({
      success: true,
      data: formattedStats,
    });
  } catch (error) {
    logger.error('Error fetching PG owner application stats:', error);
    next(error);
  }
};
