/**
 * Home Tutor Controller
 * 
 * Handles home tutor registration, search, and admin verification
 */

import { Request, Response } from 'express';
import { Op } from 'sequelize';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import HomeTutor, { VerificationStatus, TutorType, Gender } from '../models/HomeTutor.model';
import TutorContactRequest, { ContactRequestStatus } from '../models/TutorContactRequest.model';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

// Setup uploads directory for tutor photos
const TUTOR_UPLOADS_DIR = path.join(__dirname, '../../uploads/tutors');
if (!fs.existsSync(TUTOR_UPLOADS_DIR)) {
  fs.mkdirSync(TUTOR_UPLOADS_DIR, { recursive: true });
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
  const filepath = path.join(TUTOR_UPLOADS_DIR, filename);
  
  fs.writeFileSync(filepath, data, 'base64');
  return `/uploads/tutors/${filename}`;
};

/**
 * Register as Home Tutor
 */
export const registerAsTutor = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user already registered as tutor
    const existingTutor = await HomeTutor.findOne({ where: { user_id: userId } });
    if (existingTutor) {
      return res.status(400).json({
        success: false,
        message: 'You have already registered as a home tutor',
        data: { tutorId: existingTutor.id, status: existingTutor.verification_status }
      });
    }

    const {
      full_name,
      email,
      phone,
      alternate_phone,
      gender,
      date_of_birth,
      profile_image,
      tutor_type,
      current_occupation,
      institution_name,
      city,
      state,
      area,
      pincode,
      full_address,
      service_radius_km = 5,
      subjects,
      classes,
      boards,
      languages,
      experience_years,
      highest_qualification,
      qualification_details,
      specializations,
      achievements,
      id_proof_type,
      id_proof_number,
      id_proof_image,
      education_proof_image,
      address_proof_image,
      hourly_rate,
      monthly_rate,
      is_negotiable = true,
      demo_class_free = true,
      available_days,
      available_time_slots,
      max_students = 10,
      bio,
      teaching_methodology,
      why_choose_me
    } = req.body;

    // Validate required fields
    if (!full_name || !email || !phone || !gender || !city || !state || !area || !pincode ||
        !subjects || !classes || !boards || !languages || !highest_qualification || 
        !hourly_rate || !bio || !tutor_type) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields'
      });
    }

    // Process images
    let profileImageUrl: string | undefined = undefined;
    let idProofUrl: string | undefined = undefined;
    let educationProofUrl: string | undefined = undefined;
    let addressProofUrl: string | undefined = undefined;

    if (profile_image) {
      profileImageUrl = saveBase64Image(profile_image, 'profile') || undefined;
    }
    if (id_proof_image) {
      idProofUrl = saveBase64Image(id_proof_image, 'id-proof') || undefined;
    }
    if (education_proof_image) {
      educationProofUrl = saveBase64Image(education_proof_image, 'edu-proof') || undefined;
    }
    if (address_proof_image) {
      addressProofUrl = saveBase64Image(address_proof_image, 'addr-proof') || undefined;
    }

    // Create tutor profile
    const tutor = await HomeTutor.create({
      user_id: userId,
      full_name,
      email,
      phone,
      alternate_phone,
      gender,
      date_of_birth: date_of_birth ? new Date(date_of_birth) : undefined,
      profile_image: profileImageUrl,
      tutor_type,
      current_occupation,
      institution_name,
      city,
      state,
      area,
      pincode,
      full_address,
      service_radius_km,
      subjects: JSON.stringify(subjects),
      classes: JSON.stringify(classes),
      boards: JSON.stringify(boards),
      languages: JSON.stringify(languages),
      experience_years: experience_years || 0,
      highest_qualification,
      qualification_details,
      specializations: specializations ? JSON.stringify(specializations) : undefined,
      achievements,
      id_proof_type,
      id_proof_number,
      id_proof_image: idProofUrl,
      education_proof_image: educationProofUrl,
      address_proof_image: addressProofUrl,
      hourly_rate,
      monthly_rate,
      is_negotiable,
      demo_class_free,
      available_days: JSON.stringify(available_days || []),
      available_time_slots: JSON.stringify(available_time_slots || {}),
      max_students,
      bio,
      teaching_methodology,
      why_choose_me,
      verification_status: VerificationStatus.PENDING,
      is_active: true,
      is_available: false // Not available until approved
    });

    logger.info(`New home tutor registered: ${full_name} (${email})`);

    res.status(201).json({
      success: true,
      message: 'Registration successful! Your profile is pending admin verification.',
      data: {
        id: tutor.id,
        verification_status: tutor.verification_status
      }
    });

  } catch (error) {
    logger.error('Error registering home tutor:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register as home tutor'
    });
  }
};

/**
 * Get Current User's Tutor Profile
 */
export const getMyTutorProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const tutor = await HomeTutor.findOne({ where: { user_id: userId } });
    
    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'You are not registered as a home tutor'
      });
    }

    // Parse JSON fields
    const tutorData = {
      ...tutor.toJSON(),
      subjects: JSON.parse(tutor.subjects || '[]'),
      classes: JSON.parse(tutor.classes || '[]'),
      boards: JSON.parse(tutor.boards || '[]'),
      languages: JSON.parse(tutor.languages || '[]'),
      available_days: JSON.parse(tutor.available_days || '[]'),
      available_time_slots: JSON.parse(tutor.available_time_slots || '{}'),
      specializations: tutor.specializations ? JSON.parse(tutor.specializations) : []
    };

    res.json({
      success: true,
      data: tutorData
    });

  } catch (error) {
    logger.error('Error fetching tutor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tutor profile'
    });
  }
};

/**
 * Update Tutor Profile
 */
export const updateTutorProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const tutor = await HomeTutor.findOne({ where: { user_id: userId } });
    
    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'You are not registered as a home tutor'
      });
    }

    const updateData: any = { ...req.body };

    // Process profile image if updated
    if (updateData.profile_image && updateData.profile_image.startsWith('data:image')) {
      updateData.profile_image = saveBase64Image(updateData.profile_image, 'profile');
    }

    // Convert arrays to JSON strings
    if (updateData.subjects) updateData.subjects = JSON.stringify(updateData.subjects);
    if (updateData.classes) updateData.classes = JSON.stringify(updateData.classes);
    if (updateData.boards) updateData.boards = JSON.stringify(updateData.boards);
    if (updateData.languages) updateData.languages = JSON.stringify(updateData.languages);
    if (updateData.available_days) updateData.available_days = JSON.stringify(updateData.available_days);
    if (updateData.available_time_slots) updateData.available_time_slots = JSON.stringify(updateData.available_time_slots);
    if (updateData.specializations) updateData.specializations = JSON.stringify(updateData.specializations);

    // If significant changes, may require re-verification
    const significantFields = ['full_name', 'phone', 'city', 'area', 'subjects', 'classes', 'hourly_rate'];
    const hasSignificantChanges = significantFields.some(field => updateData[field] !== undefined);
    
    if (hasSignificantChanges && tutor.verification_status === VerificationStatus.APPROVED) {
      // Profile updated, may need admin review
      updateData.admin_notes = (tutor.admin_notes || '') + '\n[Profile updated by user]';
    }

    await tutor.update(updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });

  } catch (error) {
    logger.error('Error updating tutor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

/**
 * Search Verified Home Tutors (Public)
 */
export const searchTutors = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      city,
      area,
      state,
      pincode,
      subject,
      class_level,
      board,
      tutor_type,
      gender,
      min_rate,
      max_rate,
      experience_min,
      demo_free,
      rating_min,
      sortBy = 'rating',
      sortOrder = 'DESC',
      search
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    
    // Only show approved and active tutors to public
    const where: any = {
      verification_status: VerificationStatus.APPROVED,
      is_active: true,
      is_available: true
    };

    // Location filters
    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (area) where.area = { [Op.iLike]: `%${area}%` };
    if (state) where.state = { [Op.iLike]: `%${state}%` };
    if (pincode) where.pincode = pincode;

    // Tutor type and gender
    if (tutor_type) where.tutor_type = tutor_type;
    if (gender) where.gender = gender;

    // Price range
    if (min_rate) where.hourly_rate = { ...where.hourly_rate, [Op.gte]: Number(min_rate) };
    if (max_rate) where.hourly_rate = { ...where.hourly_rate, [Op.lte]: Number(max_rate) };

    // Experience
    if (experience_min) where.experience_years = { [Op.gte]: Number(experience_min) };

    // Demo class filter
    if (demo_free === 'true') where.demo_class_free = true;

    // Rating filter
    if (rating_min) where.rating = { [Op.gte]: Number(rating_min) };

    // Subject/class/board search (searches in JSON arrays)
    if (subject) {
      where.subjects = { [Op.iLike]: `%${subject}%` };
    }
    if (class_level) {
      where.classes = { [Op.iLike]: `%${class_level}%` };
    }
    if (board) {
      where.boards = { [Op.iLike]: `%${board}%` };
    }

    // General search
    if (search) {
      where[Op.or] = [
        { full_name: { [Op.iLike]: `%${search}%` } },
        { bio: { [Op.iLike]: `%${search}%` } },
        { subjects: { [Op.iLike]: `%${search}%` } },
        { area: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { rows: tutors, count: total } = await HomeTutor.findAndCountAll({
      where,
      attributes: {
        exclude: ['id_proof_number', 'id_proof_image', 'education_proof_image', 
                  'address_proof_image', 'admin_notes', 'rejection_reason']
      },
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]]
    });

    // Parse JSON fields for response
    const parsedTutors = tutors.map(tutor => ({
      ...tutor.toJSON(),
      subjects: JSON.parse(tutor.subjects || '[]'),
      classes: JSON.parse(tutor.classes || '[]'),
      boards: JSON.parse(tutor.boards || '[]'),
      languages: JSON.parse(tutor.languages || '[]'),
      available_days: JSON.parse(tutor.available_days || '[]'),
      available_time_slots: JSON.parse(tutor.available_time_slots || '{}'),
      specializations: tutor.specializations ? JSON.parse(tutor.specializations) : []
    }));

    res.json({
      success: true,
      data: {
        tutors: parsedTutors,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });

  } catch (error) {
    logger.error('Error searching tutors:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search tutors'
    });
  }
};

/**
 * Get Tutor Profile by ID (Public)
 */
export const getTutorById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const tutor = await HomeTutor.findOne({
      where: {
        id,
        verification_status: VerificationStatus.APPROVED,
        is_active: true
      },
      attributes: {
        exclude: ['id_proof_number', 'id_proof_image', 'education_proof_image', 
                  'address_proof_image', 'admin_notes', 'rejection_reason']
      }
    });

    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found'
      });
    }

    // Increment profile views
    await tutor.increment('profile_views');

    // Parse JSON fields
    const tutorData = {
      ...tutor.toJSON(),
      subjects: JSON.parse(tutor.subjects || '[]'),
      classes: JSON.parse(tutor.classes || '[]'),
      boards: JSON.parse(tutor.boards || '[]'),
      languages: JSON.parse(tutor.languages || '[]'),
      available_days: JSON.parse(tutor.available_days || '[]'),
      available_time_slots: JSON.parse(tutor.available_time_slots || '{}'),
      specializations: tutor.specializations ? JSON.parse(tutor.specializations) : []
    };

    res.json({
      success: true,
      data: tutorData
    });

  } catch (error) {
    logger.error('Error fetching tutor:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tutor details'
    });
  }
};

/**
 * Request Contact with Tutor (Authenticated users)
 */
export const requestContact = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { 
      tutor_id, 
      parent_name,
      parent_phone,
      parent_email,
      student_name, 
      student_class, 
      student_board,
      subjects_needed,
      preferred_days,
      preferred_time,
      location,
      message 
    } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Please login to contact tutor'
      });
    }

    // Validate required fields
    if (!tutor_id || !parent_name || !parent_phone || !parent_email || 
        !student_name || !student_class || !student_board || 
        !subjects_needed || !preferred_days || !preferred_time || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields'
      });
    }

    const tutor = await HomeTutor.findByPk(tutor_id);
    if (!tutor || tutor.verification_status !== VerificationStatus.APPROVED) {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found'
      });
    }

    // Create contact request
    const contactRequest = await TutorContactRequest.create({
      tutor_id,
      parent_user_id: userId,
      parent_name,
      parent_phone,
      parent_email,
      student_name,
      student_class,
      student_board,
      subjects_needed: JSON.stringify(subjects_needed),
      preferred_days: JSON.stringify(preferred_days),
      preferred_time,
      location,
      message,
      status: ContactRequestStatus.PENDING
    });

    // Increment contact requests count
    await tutor.increment('contact_requests');

    res.status(201).json({
      success: true,
      message: 'Contact request sent successfully. The tutor will contact you soon.',
      data: { requestId: contactRequest.id }
    });

  } catch (error) {
    logger.error('Error creating contact request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send contact request'
    });
  }
};

/**
 * Get My Contact Requests (For Tutors)
 */
export const getMyContactRequests = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    const tutor = await HomeTutor.findOne({ where: { user_id: userId } });
    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'You are not registered as a tutor'
      });
    }

    const { page = 1, limit = 20, status } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const where: any = { tutor_id: tutor.id };
    if (status) where.status = status;

    const { rows: requests, count: total } = await TutorContactRequest.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        requests,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });

  } catch (error) {
    logger.error('Error fetching contact requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact requests'
    });
  }
};

/**
 * Update Contact Request Status (For Tutors)
 */
export const updateContactRequestStatus = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { requestId } = req.params;
    const { status, response_message } = req.body;

    const tutor = await HomeTutor.findOne({ where: { user_id: userId } });
    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'You are not registered as a tutor'
      });
    }

    const contactRequest = await TutorContactRequest.findOne({
      where: { id: requestId, tutor_id: tutor.id }
    });

    if (!contactRequest) {
      return res.status(404).json({
        success: false,
        message: 'Contact request not found'
      });
    }

    await contactRequest.update({
      status,
      tutor_response: response_message
    });

    res.json({
      success: true,
      message: 'Contact request updated successfully'
    });

  } catch (error) {
    logger.error('Error updating contact request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update contact request'
    });
  }
};

// ==================== ADMIN ENDPOINTS ====================

/**
 * Get All Tutor Applications (Admin)
 */
export const adminGetAllTutors = async (req: AuthRequest, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      tutor_type,
      city,
      search,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (status) where.verification_status = status;
    if (tutor_type) where.tutor_type = tutor_type;
    if (city) where.city = { [Op.iLike]: `%${city}%` };

    if (search) {
      where[Op.or] = [
        { full_name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { phone: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { rows: tutors, count: total } = await HomeTutor.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]]
    });

    // Parse JSON fields
    const parsedTutors = tutors.map(tutor => ({
      ...tutor.toJSON(),
      subjects: JSON.parse(tutor.subjects || '[]'),
      classes: JSON.parse(tutor.classes || '[]'),
      boards: JSON.parse(tutor.boards || '[]'),
      languages: JSON.parse(tutor.languages || '[]')
    }));

    res.json({
      success: true,
      data: {
        tutors: parsedTutors,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });

  } catch (error) {
    logger.error('Error fetching tutors (admin):', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tutors'
    });
  }
};

/**
 * Get Pending Tutor Applications (Admin)
 */
export const adminGetPendingTutors = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const { rows: tutors, count: total } = await HomeTutor.findAndCountAll({
      where: {
        verification_status: {
          [Op.in]: [VerificationStatus.PENDING, VerificationStatus.UNDER_REVIEW]
        }
      },
      limit: Number(limit),
      offset,
      order: [['created_at', 'ASC']] // Oldest first
    });

    const parsedTutors = tutors.map(tutor => ({
      ...tutor.toJSON(),
      subjects: JSON.parse(tutor.subjects || '[]'),
      classes: JSON.parse(tutor.classes || '[]'),
      boards: JSON.parse(tutor.boards || '[]'),
      languages: JSON.parse(tutor.languages || '[]')
    }));

    res.json({
      success: true,
      data: {
        tutors: parsedTutors,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });

  } catch (error) {
    logger.error('Error fetching pending tutors:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending tutors'
    });
  }
};

/**
 * Verify/Approve Tutor (Admin)
 */
export const adminVerifyTutor = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.userId;
    const { id } = req.params;
    const { action, rejection_reason, admin_notes } = req.body;

    const tutor = await HomeTutor.findByPk(id);
    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found'
      });
    }

    let updateData: any = {
      verified_by: adminId,
      admin_notes
    };

    if (action === 'approve') {
      updateData.verification_status = VerificationStatus.APPROVED;
      updateData.verified_at = new Date();
      updateData.is_available = true; // Now available for search
    } else if (action === 'reject') {
      updateData.verification_status = VerificationStatus.REJECTED;
      updateData.rejection_reason = rejection_reason;
      updateData.is_available = false;
    } else if (action === 'review') {
      updateData.verification_status = VerificationStatus.UNDER_REVIEW;
    } else if (action === 'suspend') {
      updateData.verification_status = VerificationStatus.SUSPENDED;
      updateData.is_available = false;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use: approve, reject, review, or suspend'
      });
    }

    await tutor.update(updateData);

    logger.info(`Tutor ${tutor.full_name} (${id}) ${action}ed by admin ${adminId}`);

    res.json({
      success: true,
      message: `Tutor ${action}ed successfully`,
      data: {
        id: tutor.id,
        verification_status: updateData.verification_status
      }
    });

  } catch (error) {
    logger.error('Error verifying tutor:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify tutor'
    });
  }
};

/**
 * Get Tutor Statistics (Admin)
 */
export const adminGetTutorStats = async (req: AuthRequest, res: Response) => {
  try {
    const stats = await HomeTutor.findAll({
      attributes: [
        'verification_status',
        [HomeTutor.sequelize!.fn('COUNT', HomeTutor.sequelize!.col('id')), 'count']
      ],
      group: ['verification_status']
    });

    const typeStats = await HomeTutor.findAll({
      attributes: [
        'tutor_type',
        [HomeTutor.sequelize!.fn('COUNT', HomeTutor.sequelize!.col('id')), 'count']
      ],
      group: ['tutor_type']
    });

    const totalTutors = await HomeTutor.count();
    const activeTutors = await HomeTutor.count({ 
      where: { verification_status: VerificationStatus.APPROVED, is_active: true } 
    });
    const pendingVerification = await HomeTutor.count({ 
      where: { verification_status: VerificationStatus.PENDING } 
    });
    const totalContactRequests = await HomeTutor.sum('contact_requests') || 0;

    res.json({
      success: true,
      data: {
        overview: {
          totalTutors,
          activeTutors,
          pendingVerification,
          totalContactRequests
        },
        byStatus: stats,
        byType: typeStats
      }
    });

  } catch (error) {
    logger.error('Error fetching tutor stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
};
