import { Request, Response } from 'express';
import { Op, QueryTypes } from 'sequelize';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { TeacherApplication } from '../models';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import { UserStatus, UserRole } from '../types';
import { sequelize } from '../config/database';

// Setup uploads directory for teacher photos
const TEACHER_UPLOADS_DIR = path.join(__dirname, '../../uploads/teachers');
if (!fs.existsSync(TEACHER_UPLOADS_DIR)) {
  fs.mkdirSync(TEACHER_UPLOADS_DIR, { recursive: true });
}

/**
 * Save base64 image to disk and return the relative URL
 */
const saveBase64Image = (base64Data: string, prefix: string): string | null => {
  if (!base64Data || typeof base64Data !== 'string' || !base64Data.startsWith('data:image')) {
    return null;
  }
  
  const matches = base64Data.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!matches) return null;
  
  const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
  const data = matches[2];
  const filename = `${prefix}-${uuidv4()}.${ext}`;
  const filepath = path.join(TEACHER_UPLOADS_DIR, filename);
  
  fs.writeFileSync(filepath, data, 'base64');
  return `/uploads/teachers/${filename}`;
};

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
      
      // Update the user's status to active (verified)
      const user = await User.findByPk(application.userId);
      if (user) {
        user.status = UserStatus.ACTIVE;
        await user.save();
        logger.info(`Teacher ${user.email} verified and activated`);
        
        // Create or update teacher record in teachers table (for Find Teachers feature)
        try {
          // Check if teacher already exists in teachers table
          const [existingTeacher] = await sequelize.query(
            `SELECT id FROM teachers WHERE email = :email`,
            { 
              replacements: { email: application.email },
              type: QueryTypes.SELECT 
            }
          ) as any[];
          
          const teacherData = {
            id: application.userId,
            name: application.name,
            email: application.email,
            phone: application.phone || '',
            city: application.city || '',
            state: application.state || '',
            subjects: JSON.stringify(application.specializations || []),
            grades: JSON.stringify(application.certifications || []),
            qualifications: application.education || '',
            experience_years: application.experience || 0,
            rating: 0,
            total_reviews: 0,
            bio: application.bio || '',
            profile_image: application.avatar || '',
            availability: JSON.stringify(application.availability || {}),
            fee_range_min: parseInt(String(application.hourlyRate)) || 0,
            fee_range_max: (parseInt(String(application.hourlyRate)) || 0) * 2,
            teaching_mode: 'both',
            type: 'teacher',
            verified: true
          };
          
          if (existingTeacher) {
            // Update existing teacher
            await sequelize.query(
              `UPDATE teachers SET 
                name = :name, phone = :phone, city = :city, state = :state,
                subjects = :subjects, grades = :grades, qualifications = :qualifications,
                experience_years = :experience_years, bio = :bio, profile_image = :profile_image,
                availability = :availability, fee_range_min = :fee_range_min, 
                fee_range_max = :fee_range_max, verified = :verified,
                updated_at = NOW()
              WHERE email = :email`,
              { replacements: teacherData, type: QueryTypes.UPDATE }
            );
            logger.info(`Updated teacher record for ${application.email}`);
          } else {
            // Insert new teacher
            await sequelize.query(
              `INSERT INTO teachers (id, name, email, phone, city, state, subjects, grades, 
                qualifications, experience_years, rating, total_reviews, bio, profile_image, 
                availability, fee_range_min, fee_range_max, teaching_mode, type, verified, created_at, updated_at)
              VALUES (:id, :name, :email, :phone, :city, :state, :subjects, :grades,
                :qualifications, :experience_years, :rating, :total_reviews, :bio, :profile_image,
                :availability, :fee_range_min, :fee_range_max, :teaching_mode, :type, :verified, NOW(), NOW())`,
              { replacements: teacherData, type: QueryTypes.INSERT }
            );
            logger.info(`Created teacher record for ${application.email}`);
          }
        } catch (teacherError) {
          logger.error('Failed to create/update teacher record:', teacherError);
          // Don't fail the approval, just log the error
        }
      }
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

/**
 * Admin: Directly Add Teacher (No approval needed)
 * Creates a verified teacher directly - visible in Find Teachers immediately
 */
export const createTeacherDirectly = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const {
      name,
      email,
      phone,
      password,
      coachingName,
      specializations,
      experience,
      education,
      institution,
      city,
      state,
      bio,
      hourlyRate,
      rateType,
      certifications,
      languages,
      availability,
      teachingMode,
      avatar,
      profilePhoto,
      coachingPhoto
    } = req.body;

    // Save uploaded photos
    const savedProfilePhoto = profilePhoto ? saveBase64Image(profilePhoto, 'profile') : null;
    const savedCoachingPhoto = coachingPhoto ? saveBase64Image(coachingPhoto, 'coaching') : null;

    // Validate required fields
    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and phone are required',
      });
    }

    // Check if teacher with this email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists',
      });
    }

    // Check if phone number already exists
    if (phone) {
      const existingPhone = await User.findOne({ where: { phone } });
      if (existingPhone) {
        return res.status(400).json({
          success: false,
          message: 'A user with this phone number already exists',
        });
      }
    }

    // Generate application number
    const applicationNumber = await generateApplicationNumber();
    
    // Start a transaction
    const transaction = await sequelize.transaction();
    
    try {
      // 1. Create User account with teacher role - directly as ACTIVE
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash(password || 'Teacher@123', 10);
      
      const user = await User.create({
        email,
        phone,
        password: hashedPassword,
        role: UserRole.TEACHER,
        status: UserStatus.ACTIVE, // Directly active - no verification needed
        teacherVerified: true,
        emailVerified: true,
        phoneVerified: true,
      }, { transaction });

      // 2. Create TeacherApplication record (for tracking/records) - directly approved
      const application = await TeacherApplication.create({
        applicationNumber,
        userId: user.id,
        name,
        email,
        phone,
        avatar: savedProfilePhoto || avatar || '',
        specializations: specializations || [],
        experience: experience || 0,
        education: education || '',
        institution: institution || '',
        city: city || '',
        state: state || '',
        bio: bio || '',
        hourlyRate: hourlyRate || 0,
        certifications: certifications || [],
        languages: languages || ['English', 'Hindi'],
        availability: availability || ['weekdays', 'weekends'],
        documents: { coachingPhoto: savedCoachingPhoto || null },
        status: 'approved', // Directly approved - admin added
        reviewNotes: 'Added directly by admin - no verification required',
        reviewedById: authReq.user!.userId,
        reviewedByName: authReq.user!.email,
        reviewedAt: new Date(),
        approvedAt: new Date(),
      }, { transaction });

      // 3. Create teacher record in teachers table (for Find Teachers feature)
      const teacherData = {
        id: user.id,
        name,
        email,
        phone: phone || '',
        city: city || '',
        state: state || '',
        coaching_name: coachingName || '',
        subjects: JSON.stringify(specializations || []),
        grades: JSON.stringify(certifications || []),
        qualifications: education || '',
        experience_years: experience || 0,
        rating: 0,
        total_reviews: 0,
        bio: bio || '',
        profile_image: savedProfilePhoto || avatar || '',
        cover_image: savedCoachingPhoto || '',
        availability: JSON.stringify({ 
          schedule: availability || [], 
          rateType: rateType || 'hourly',
          coachingPhoto: savedCoachingPhoto || null
        }),
        fee_range_min: parseInt(String(hourlyRate)) || 0,
        fee_range_max: (parseInt(String(hourlyRate)) || 0) * 2,
        teaching_mode: teachingMode || 'both',
        type: 'teacher',
        verified: true // Directly verified
      };

      await sequelize.query(
        `INSERT INTO teachers (id, name, email, phone, city, state, coaching_name, subjects, grades, 
          qualifications, experience_years, rating, total_reviews, bio, profile_image, cover_image,
          availability, fee_range_min, fee_range_max, teaching_mode, type, verified, created_at, updated_at)
        VALUES (:id, :name, :email, :phone, :city, :state, :coaching_name, :subjects, :grades,
          :qualifications, :experience_years, :rating, :total_reviews, :bio, :profile_image, :cover_image,
          :availability, :fee_range_min, :fee_range_max, :teaching_mode, :type, :verified, NOW(), NOW())
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name, phone = EXCLUDED.phone, city = EXCLUDED.city, state = EXCLUDED.state,
          coaching_name = EXCLUDED.coaching_name, subjects = EXCLUDED.subjects, verified = EXCLUDED.verified, 
          profile_image = EXCLUDED.profile_image, cover_image = EXCLUDED.cover_image, updated_at = NOW()`,
        { replacements: teacherData, type: QueryTypes.INSERT, transaction }
      );

      // Commit transaction
      await transaction.commit();

      logger.info(`Admin ${authReq.user!.email} directly added teacher: ${email}`);

      res.status(201).json({
        success: true,
        message: 'Teacher added successfully and is now visible in Find Teachers',
        data: {
          user: {
            id: user.id,
            name: name, // Use name from form data (User model doesn't have name field)
            email: user.email,
            role: user.role,
            status: user.status,
          },
          application,
          credentials: {
            email,
            password: password || 'Teacher@123',
            note: 'Please share these credentials with the teacher securely'
          }
        },
      });
    } catch (innerError) {
      await transaction.rollback();
      throw innerError;
    }
  } catch (error: any) {
    logger.error('Error creating teacher directly:', error);
    
    // Better error message for Sequelize validation errors
    let errorMessage = error.message || 'Failed to create teacher';
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      const errors = error.errors?.map((e: any) => e.message).join(', ');
      errorMessage = errors || errorMessage;
      if (error.name === 'SequelizeUniqueConstraintError') {
        errorMessage = 'A user with this email or phone already exists';
      }
    }
    
    res.status(500).json({
      success: false,
      message: errorMessage,
    });
  }
};

// Update an existing teacher
export const updateTeacher = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      experience,
      city,
      state,
      education,
      institution,
      coachingName,
      hourlyRate,
      bio,
      specializations,
    } = req.body;

    // Find the teacher application
    const application = await TeacherApplication.findByPk(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    // Update TeacherApplication
    await application.update({
      name,
      email,
      phone,
      experience: parseInt(String(experience)) || application.experience,
      city: city || application.city,
      state: state || application.state,
      education: education || application.education,
      institution: institution || application.institution,
      hourlyRate: parseInt(String(hourlyRate)) || application.hourlyRate,
      bio: bio || application.bio,
      specializations: specializations || application.specializations,
    });

    // Update teachers table
    await sequelize.query(
      `UPDATE teachers SET
        name = :name,
        email = :email,
        phone = :phone,
        city = :city,
        state = :state,
        coaching_name = :coachingName,
        qualifications = :education,
        experience_years = :experience,
        bio = :bio,
        fee_range_min = :hourlyRate,
        fee_range_max = :hourlyRateMax,
        updated_at = NOW()
      WHERE id = :userId`,
      {
        replacements: {
          userId: application.userId,
          name,
          email,
          phone: phone || '',
          city: city || '',
          state: state || '',
          coachingName: coachingName || '',
          education: education || '',
          experience: parseInt(String(experience)) || 0,
          bio: bio || '',
          hourlyRate: parseInt(String(hourlyRate)) || 0,
          hourlyRateMax: (parseInt(String(hourlyRate)) || 0) * 2,
        },
        type: QueryTypes.UPDATE,
      }
    );

    logger.info(`Admin ${authReq.user!.email} updated teacher: ${email}`);

    res.json({
      success: true,
      message: 'Teacher updated successfully',
      data: application,
    });
  } catch (error: any) {
    logger.error('Error updating teacher:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update teacher',
    });
  }
};

// Delete a teacher
export const deleteTeacher = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { id } = req.params;

    // Find the teacher application
    const application = await TeacherApplication.findByPk(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    const userId = application.userId;
    const teacherEmail = application.email;
    const transaction = await sequelize.transaction();

    try {
      // Delete from teachers table
      await sequelize.query(
        `DELETE FROM teachers WHERE id = :userId`,
        { replacements: { userId }, type: QueryTypes.DELETE, transaction }
      );

      // Delete the application
      await application.destroy({ transaction });

      // Delete the user record
      await User.destroy({ where: { id: userId }, transaction });

      await transaction.commit();

      logger.info(`Admin ${authReq.user!.email} deleted teacher: ${teacherEmail}`);

      res.json({
        success: true,
        message: 'Teacher deleted successfully',
      });
    } catch (innerError) {
      await transaction.rollback();
      throw innerError;
    }
  } catch (error: any) {
    logger.error('Error deleting teacher:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete teacher',
    });
  }
};
