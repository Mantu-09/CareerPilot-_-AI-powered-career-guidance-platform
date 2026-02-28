import { Request, Response } from 'express';
import { Op, QueryTypes } from 'sequelize';
import { CounselorApplication } from '../models';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import { UserStatus } from '../types';
import { sequelize } from '../config/database';

/**
 * Generate unique application number
 */
const generateApplicationNumber = async (): Promise<string> => {
  const count = await CounselorApplication.count();
  return `APP-C-${String(count + 1).padStart(5, '0')}`;
};

/**
 * Get All Counselor Applications
 */
export const getAllCounselorApplications = async (req: Request, res: Response) => {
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

    const { rows: applications, count: total } = await CounselorApplication.findAndCountAll({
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
    logger.error('Error fetching counselor applications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch counselor applications',
    });
  }
};

/**
 * Get Counselor Application by ID
 */
export const getCounselorApplicationById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const application = await CounselorApplication.findByPk(id);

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
    logger.error('Error fetching counselor application:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch counselor application',
    });
  }
};

/**
 * Review Counselor Application (Approve/Reject)
 */
export const reviewCounselorApplication = async (req: Request, res: Response) => {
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

    const application = await CounselorApplication.findByPk(id);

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
      
      // Update the user's status to active (verified)
      const user = await User.findByPk(application.userId);
      if (user) {
        user.status = UserStatus.ACTIVE;
        await user.save();
        logger.info(`Counselor ${user.email} verified and activated`);
        
        // Create or update counselor record in counselor_profiles table (for Find Counselors feature)
        try {
          // Ensure the counselor_profiles table exists (in case counselor-service hasn't started yet)
          await sequelize.query(`
            CREATE TABLE IF NOT EXISTS counselor_profiles (
              id UUID PRIMARY KEY,
              user_id UUID,
              first_name VARCHAR(255) DEFAULT '',
              last_name VARCHAR(255) DEFAULT '',
              email VARCHAR(255) UNIQUE,
              phone VARCHAR(50) DEFAULT '',
              title VARCHAR(255) DEFAULT '',
              bio TEXT DEFAULT '',
              specializations JSONB DEFAULT '[]',
              qualifications JSONB DEFAULT '[]',
              certifications JSONB DEFAULT '[]',
              experience INTEGER DEFAULT 0,
              languages JSONB DEFAULT '["English"]',
              hourly_rate DECIMAL(10,2) DEFAULT 0,
              session_types JSONB DEFAULT '[]',
              availability JSONB DEFAULT '{}',
              location VARCHAR(255) DEFAULT '',
              timezone VARCHAR(100) DEFAULT 'Asia/Kolkata',
              is_online BOOLEAN DEFAULT false,
              is_verified BOOLEAN DEFAULT false,
              verification_status VARCHAR(50) DEFAULT 'pending',
              rating DECIMAL(3,2) DEFAULT 0,
              total_reviews INTEGER DEFAULT 0,
              total_clients INTEGER DEFAULT 0,
              total_sessions INTEGER DEFAULT 0,
              total_earnings DECIMAL(10,2) DEFAULT 0,
              response_time INTEGER DEFAULT 0,
              accepting_new_clients BOOLEAN DEFAULT true,
              max_active_clients INTEGER DEFAULT 20,
              current_active_clients INTEGER DEFAULT 0,
              last_active TIMESTAMP WITH TIME ZONE,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
              updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
          `);

          // Check if counselor already exists in counselor_profiles table
          const [existingCounselor] = await sequelize.query(
            `SELECT id FROM counselor_profiles WHERE email = :email`,
            { 
              replacements: { email: application.email },
              type: QueryTypes.SELECT 
            }
          ) as any[];
          
          const counselorData = {
            id: application.userId,
            user_id: application.userId,
            first_name: application.name.split(' ')[0] || '',
            last_name: application.name.split(' ').slice(1).join(' ') || '',
            email: application.email,
            phone: application.phone || '',
            title: 'Professional Counselor',
            bio: application.bio || '',
            specializations: JSON.stringify(application.specializations || []),
            qualifications: JSON.stringify([application.education]),
            certifications: JSON.stringify(application.certifications || []),
            experience: application.experience || 0,
            languages: JSON.stringify(application.languages || ['English', 'Hindi']),
            hourly_rate: parseInt(String(application.hourlyRate)) || 0,
            session_types: JSON.stringify(application.sessionModes || []),
            availability: JSON.stringify({}),
            location: application.city || '',
            timezone: 'Asia/Kolkata',
            is_online: false,
            is_verified: true,
            verification_status: 'verified',
            rating: 0,
            total_reviews: 0,
            total_clients: 0,
            total_sessions: 0,
            total_earnings: 0,
            response_time: 0,
            accepting_new_clients: true,
            max_active_clients: 20,
            current_active_clients: 0
          };
          
          if (existingCounselor) {
            // Update existing counselor
            await sequelize.query(
              `UPDATE counselor_profiles SET 
                first_name = :first_name, last_name = :last_name, phone = :phone,
                bio = :bio, specializations = :specializations, qualifications = :qualifications,
                certifications = :certifications, experience = :experience, languages = :languages,
                hourly_rate = :hourly_rate, session_types = :session_types, location = :location,
                is_verified = :is_verified, verification_status = :verification_status,
                updated_at = NOW()
              WHERE email = :email`,
              { replacements: counselorData, type: QueryTypes.UPDATE }
            );
            logger.info(`Updated counselor profile for ${application.email}`);
          } else {
            // Insert new counselor
            await sequelize.query(
              `INSERT INTO counselor_profiles (
                id, user_id, first_name, last_name, email, phone, title, bio, 
                specializations, qualifications, certifications, experience, languages,
                hourly_rate, session_types, availability, location, timezone, is_online,
                is_verified, verification_status, rating, total_reviews, total_clients,
                total_sessions, total_earnings, response_time, accepting_new_clients,
                max_active_clients, current_active_clients, last_active, created_at, updated_at
              ) VALUES (
                :id, :user_id, :first_name, :last_name, :email, :phone, :title, :bio,
                :specializations, :qualifications, :certifications, :experience, :languages,
                :hourly_rate, :session_types, :availability, :location, :timezone, :is_online,
                :is_verified, :verification_status, :rating, :total_reviews, :total_clients,
                :total_sessions, :total_earnings, :response_time, :accepting_new_clients,
                :max_active_clients, :current_active_clients, NOW(), NOW(), NOW()
              )`,
              { replacements: counselorData, type: QueryTypes.INSERT }
            );
            logger.info(`Created counselor profile for ${application.email}`);
          }
        } catch (dbError) {
          logger.error('Error creating/updating counselor profile:', dbError);
          // Continue even if profile creation fails
        }
      }
    } else if (status === 'rejected') {
      application.rejectedAt = new Date();
    }

    await application.save();

    logger.info(`Counselor application ${id} ${status} by ${authReq.user!.email}`);

    res.json({
      success: true,
      message: `Application ${status} successfully`,
      data: { application },
    });
  } catch (error) {
    logger.error('Error reviewing counselor application:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to review counselor application',
    });
  }
};

/**
 * Update Counselor Application Status
 */
export const updateCounselorApplicationStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const application = await CounselorApplication.findByPk(id);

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
      message: 'Application status updated',
      data: { application },
    });
  } catch (error) {
    logger.error('Error updating counselor application status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update counselor application status',
    });
  }
};

/**
 * Get Counselor Application Stats
 */
export const getCounselorApplicationStats = async (req: Request, res: Response) => {
  try {
    const total = await CounselorApplication.count();
    const pending = await CounselorApplication.count({ where: { status: 'pending' } });
    const approved = await CounselorApplication.count({ where: { status: 'approved' } });
    const rejected = await CounselorApplication.count({ where: { status: 'rejected' } });
    const underReview = await CounselorApplication.count({ where: { status: 'under_review' } });

    res.json({
      success: true,
      data: {
        total,
        pending,
        approved,
        rejected,
        underReview,
      },
    });
  } catch (error) {
    logger.error('Error fetching counselor application stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch counselor application stats',
    });
  }
};
