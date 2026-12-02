/**
 * Job Controller
 * 
 * Handles all job and internship related operations
 */

import { Request, Response } from 'express';
import { Op, WhereOptions } from 'sequelize';
import { Job, JobApplication } from '../models/Job.model';
import { User } from '../models';
import { logger } from '../utils/logger';
import { shapePublicJob } from '../utils/publicPiiSanitizer';

// ========================
// Admin Operations
// ========================

/**
 * Get all jobs (Admin)
 */
export const getAllJobs = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 500, 
      status, 
      type, 
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (status) where.status = status;
    if (type) where.type = type;
    if (category) where.category = category;
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { company: { [Op.iLike]: `%${search}%` } },
        { location: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { rows: jobs, count: total } = await Job.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[String(sortBy), String(sortOrder).toUpperCase()]],
    });

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching jobs:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch jobs' });
  }
};

/**
 * Get job by ID (Admin)
 */
export const getJobById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const job = await Job.findByPk(id, {
      include: [{
        model: JobApplication,
        as: 'applications'
      }]
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    res.json({ success: true, data: job });
  } catch (error) {
    logger.error('Error fetching job:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch job' });
  }
};

/**
 * Create new job (Admin)
 */
export const createJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const jobData = req.body;

    const job = await Job.create({
      ...jobData,
      createdById: user.userId,
      createdByName: user.name || user.email,
      status: jobData.status || 'draft',
      publishedAt: jobData.status === 'active' ? new Date() : null
    });

    logger.info(`Job created: ${job.id} by ${user.email}`);
    res.status(201).json({ success: true, data: job, message: 'Job created successfully' });
  } catch (error) {
    logger.error('Error creating job:', error);
    res.status(500).json({ success: false, message: 'Failed to create job' });
  }
};

/**
 * Update job (Admin)
 */
export const updateJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const user = (req as any).user;

    const job = await Job.findByPk(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Set publishedAt if status changes to active
    if (updates.status === 'active' && job.status !== 'active') {
      updates.publishedAt = new Date();
    }

    await job.update(updates);

    logger.info(`Job updated: ${id} by ${user.email}`);
    res.json({ success: true, data: job, message: 'Job updated successfully' });
  } catch (error) {
    logger.error('Error updating job:', error);
    res.status(500).json({ success: false, message: 'Failed to update job' });
  }
};

/**
 * Delete job (Admin)
 */
export const deleteJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const job = await Job.findByPk(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    await job.destroy();

    logger.info(`Job deleted: ${id} by ${user.email}`);
    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    logger.error('Error deleting job:', error);
    res.status(500).json({ success: false, message: 'Failed to delete job' });
  }
};

/**
 * Get job applications (Admin)
 */
export const getJobApplications = async (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;
    const { 
      page = 1, 
      limit = 20, 
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = { jobId };

    if (status) where.status = status;

    const { rows: applications, count: total } = await JobApplication.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[String(sortBy), String(sortOrder).toUpperCase()]],
      include: [{
        model: Job,
        as: 'job',
        attributes: ['id', 'title', 'company']
      }]
    });

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching applications:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch applications' });
  }
};

/**
 * Get all applications across all jobs (Admin)
 */
export const getAllApplications = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { applicantName: { [Op.iLike]: `%${search}%` } },
        { applicantEmail: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { rows: applications, count: total } = await JobApplication.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[String(sortBy), String(sortOrder).toUpperCase()]],
      include: [{
        model: Job,
        as: 'job',
        attributes: ['id', 'title', 'company', 'type']
      }]
    });

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching all applications:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch applications' });
  }
};

/**
 * Update application status (Admin)
 */
export const updateApplicationStatus = async (req: Request, res: Response) => {
  try {
    const { applicationId } = req.params;
    const { status, reviewNotes } = req.body;
    const user = (req as any).user;

    const application = await JobApplication.findByPk(applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    await application.update({
      status,
      reviewNotes,
      reviewedById: user.userId,
      reviewedByName: user.name || user.email,
      reviewedAt: new Date()
    });

    logger.info(`Application ${applicationId} status updated to ${status} by ${user.email}`);
    res.json({ success: true, data: application, message: 'Application status updated' });
  } catch (error) {
    logger.error('Error updating application status:', error);
    res.status(500).json({ success: false, message: 'Failed to update application' });
  }
};

/**
 * Get job statistics (Admin)
 */
export const getJobStats = async (req: Request, res: Response) => {
  try {
    const totalJobs = await Job.count();
    const activeJobs = await Job.count({ where: { status: 'active' } });
    const internships = await Job.count({ where: { type: 'internship' } });
    const fullTimeJobs = await Job.count({ where: { type: 'full-time' } });
    
    const totalApplications = await JobApplication.count();
    const pendingApplications = await JobApplication.count({ where: { status: 'pending' } });
    const hiredApplications = await JobApplication.count({ where: { status: 'hired' } });

    // Jobs by category
    const jobsByCategory = await Job.findAll({
      attributes: [
        'category',
        [Job.sequelize!.fn('COUNT', Job.sequelize!.col('id')), 'count']
      ],
      group: ['category'],
      raw: true
    });

    // Applications by status
    const applicationsByStatus = await JobApplication.findAll({
      attributes: [
        'status',
        [JobApplication.sequelize!.fn('COUNT', JobApplication.sequelize!.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    res.json({
      success: true,
      data: {
        overview: {
          totalJobs,
          activeJobs,
          internships,
          fullTimeJobs,
          totalApplications,
          pendingApplications,
          hiredApplications
        },
        jobsByCategory,
        applicationsByStatus
      }
    });
  } catch (error) {
    logger.error('Error fetching job stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch statistics' });
  }
};

// ========================
// Public/Student Operations
// ========================

/**
 * Get active jobs (Public)
 */
export const getActiveJobs = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 500, 
      type,
      category,
      location,
      locationType,
      experience,
      search,
      sortBy = 'publishedAt',
      sortOrder = 'desc'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {
      status: 'active',
      [Op.or]: [
        { applicationDeadline: null },
        { applicationDeadline: { [Op.gte]: new Date() } }
      ]
    };

    if (type) where.type = type;
    if (category) where.category = category;
    if (locationType) where.locationType = locationType;
    if (experience) where.experience = experience;
    if (location) {
      where[Op.or] = [
        { location: { [Op.iLike]: `%${location}%` } },
        { city: { [Op.iLike]: `%${location}%` } },
        { state: { [Op.iLike]: `%${location}%` } }
      ];
    }
    if (search) {
      where[Op.and] = [
        {
          [Op.or]: [
            { title: { [Op.iLike]: `%${search}%` } },
            { company: { [Op.iLike]: `%${search}%` } },
            { skills: { [Op.contains]: [search] } }
          ]
        }
      ];
    }

    const viewer = (req as any).user;
    const isAdmin = Boolean(
      viewer?.role &&
      ['admin', 'super_admin', 'platform_admin', 'moderator', 'content_manager', 'support'].includes(
        String(viewer.role).toLowerCase()
      )
    );
    const isAuthenticated = Boolean(viewer?.userId);
    const excludeAttrs = isAdmin
      ? []
      : isAuthenticated
        ? ['createdById', 'createdByName']
        : ['createdById', 'createdByName', 'contactEmail', 'contactPhone'];
    const { rows: jobs, count: total } = await Job.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [
        ['isFeatured', 'DESC'],
        ['isUrgent', 'DESC'],
        [String(sortBy), String(sortOrder).toUpperCase()]
      ],
      ...(excludeAttrs.length ? { attributes: { exclude: excludeAttrs } } : {})
    });

    const shapedJobs = jobs.map((job) => shapePublicJob(job, viewer));

    res.json({
      success: true,
      data: {
        jobs: shapedJobs,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching active jobs:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch jobs' });
  }
};

/**
 * Get job details (Public)
 */
export const getJobDetails = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const viewer = (req as any).user;
    const isAdmin = Boolean(
      viewer?.role &&
      ['admin', 'super_admin', 'platform_admin', 'moderator', 'content_manager', 'support'].includes(
        String(viewer.role).toLowerCase()
      )
    );
    const isAuthenticated = Boolean(viewer?.userId);
    const excludeAttrs = isAdmin
      ? []
      : isAuthenticated
        ? ['createdById', 'createdByName']
        : ['createdById', 'createdByName', 'contactEmail', 'contactPhone'];

    const job = await Job.findOne({
      where: { id, status: 'active' },
      ...(excludeAttrs.length ? { attributes: { exclude: excludeAttrs } } : {})
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Increment view count
    await job.increment('viewCount');

    res.json({ success: true, data: shapePublicJob(job, viewer) });
  } catch (error) {
    logger.error('Error fetching job details:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch job details' });
  }
};

/**
 * Track external application for a job (Authenticated user)
 * 
 * This is a lightweight tracking endpoint — the student applies directly on the
 * company's career page. This just records that they marked themselves as applied.
 */
export const applyForJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    // Check if job exists and is active
    const job = await Job.findOne({
      where: { 
        id, 
        status: 'active',
        [Op.or]: [
          { applicationDeadline: null },
          { applicationDeadline: { [Op.gte]: new Date() } }
        ]
      } as WhereOptions
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found or no longer active' });
    }

    // Check if already tracked
    const existingApplication = await JobApplication.findOne({
      where: { jobId: id, userId: user.userId }
    });

    if (existingApplication) {
      return res.status(400).json({ success: false, message: 'You have already tracked this application' });
    }

    // Create a lightweight tracking record — no form data needed
    const application = await JobApplication.create({
      jobId: id,
      userId: user.userId,
      applicantName: user.name || user.email,
      applicantEmail: user.email,
      experience: 'Not specified',
      skills: [],
      status: 'pending' // repurposed: means 'applied externally'
    });

    // Increment application count for analytics
    await job.increment('applicationCount');

    logger.info(`External application tracked: ${application.id} for job ${id} by ${user.email}`);
    res.status(201).json({ success: true, data: application, message: 'Application tracked successfully' });
  } catch (error) {
    logger.error('Error tracking application:', error);
    res.status(500).json({ success: false, message: 'Failed to track application' });
  }
};

/**
 * Get user's applications (Authenticated user)
 */
export const getMyApplications = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const { rows: applications, count: total } = await JobApplication.findAndCountAll({
      where: { userId: user.userId },
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']],
      include: [{
        model: Job,
        as: 'job',
        attributes: ['id', 'title', 'company', 'companyLogo', 'type', 'location', 'status']
      }]
    });

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching user applications:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch your applications' });
  }
};

/**
 * Withdraw application (Authenticated user) — kept for backward compatibility
 */
export const withdrawApplication = async (req: Request, res: Response) => {
  try {
    const { applicationId } = req.params;
    const user = (req as any).user;

    const application = await JobApplication.findOne({
      where: { id: applicationId, userId: user.userId }
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (['hired', 'rejected'].includes(application.status)) {
      return res.status(400).json({ success: false, message: 'Cannot withdraw this application' });
    }

    await application.update({ status: 'withdrawn' });

    // Decrement application count
    await Job.decrement('applicationCount', { where: { id: application.jobId } });

    logger.info(`Application ${applicationId} withdrawn by ${user.email}`);
    res.json({ success: true, message: 'Application withdrawn successfully' });
  } catch (error) {
    logger.error('Error withdrawing application:', error);
    res.status(500).json({ success: false, message: 'Failed to withdraw application' });
  }
};

/**
 * Remove application tracking record (Authenticated user)
 * 
 * Allows a student to completely remove a tracked application from their list.
 */
export const removeApplicationTracking = async (req: Request, res: Response) => {
  try {
    const { applicationId } = req.params;
    const user = (req as any).user;

    const application = await JobApplication.findOne({
      where: { id: applicationId, userId: user.userId }
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Decrement application count
    await Job.decrement('applicationCount', { where: { id: application.jobId } });

    await application.destroy();

    logger.info(`Application tracking ${applicationId} removed by ${user.email}`);
    res.json({ success: true, message: 'Application removed from tracking' });
  } catch (error) {
    logger.error('Error removing application tracking:', error);
    res.status(500).json({ success: false, message: 'Failed to remove application' });
  }
};

/**
 * Get featured jobs (Public)
 */
export const getFeaturedJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await Job.findAll({
      where: {
        status: 'active',
        isFeatured: true,
        [Op.or]: [
          { applicationDeadline: null },
          { applicationDeadline: { [Op.gte]: new Date() } }
        ]
      } as WhereOptions,
      limit: 6,
      order: [['publishedAt', 'DESC']],
      attributes: ['id', 'title', 'company', 'companyLogo', 'type', 'location', 'locationType', 'salaryMin', 'salaryMax', 'salaryType', 'currency', 'experience', 'skills', 'applicationDeadline', 'isUrgent']
    });

    res.json({ success: true, data: jobs });
  } catch (error) {
    logger.error('Error fetching featured jobs:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch featured jobs' });
  }
};

/**
 * Get job categories (Public)
 */
export const getJobCategories = async (req: Request, res: Response) => {
  try {
    const categories = await Job.findAll({
      where: { status: 'active' },
      attributes: [
        'category',
        [Job.sequelize!.fn('COUNT', Job.sequelize!.col('id')), 'count']
      ],
      group: ['category'],
      raw: true
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    logger.error('Error fetching job categories:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
};
