/**
 * Home Tutor Controller
 * 
 * Handles home tutor registration, search, and admin verification
 */

import { Request, Response } from 'express';
import { Op } from 'sequelize';
import HomeTutor, { VerificationStatus, TutorType, Gender } from '../models/HomeTutor.model';
import TutorContactRequest, { ContactRequestStatus } from '../models/TutorContactRequest.model';
import TutorReview from '../models/TutorReview.model';
import User from '../models/User.model';
import UserProfile from '../models/UserProfile.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import { uploadBase64Image, UPLOAD_FOLDERS } from '../utils/cloudinary';
import { shapePublicHomeTutor, shapePublicTutorReview } from '../utils/publicPiiSanitizer';
import { normalizeReportPayload, validateUgcText } from '../utils/ugcModeration';

/**
 * Upload a base64 image to Cloudinary and return the secure URL.
 * Falls back to null if the upload fails or data is invalid.
 */
const uploadTutorImage = async (base64Data: string, prefix: string): Promise<string | null> => {
  if (!base64Data || typeof base64Data !== 'string' || !base64Data.startsWith('data:image')) {
    return null;
  }
  const result = await uploadBase64Image(base64Data, {
    folder: UPLOAD_FOLDERS.TUTOR_IMAGES,
    publicId: `${prefix}-${Date.now()}`,
  });
  return result.success && result.secureUrl ? result.secureUrl : null;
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

    // Process images — upload to Cloudinary (persistent across deploys)
    let profileImageUrl: string | undefined = undefined;
    let idProofUrl: string | undefined = undefined;
    let educationProofUrl: string | undefined = undefined;
    let addressProofUrl: string | undefined = undefined;

    if (profile_image) {
      profileImageUrl = (await uploadTutorImage(profile_image, 'profile')) || undefined;
    }

    // If no profile photo uploaded, fall back to the student's profile avatar
    if (!profileImageUrl) {
      const userProfile = await UserProfile.findOne({ where: { userId } });
      if (userProfile?.avatarUrl) {
        profileImageUrl = userProfile.avatarUrl;
      }
    }

    if (id_proof_image) {
      idProofUrl = (await uploadTutorImage(id_proof_image, 'id-proof')) || undefined;
    }
    if (education_proof_image) {
      educationProofUrl = (await uploadTutorImage(education_proof_image, 'edu-proof')) || undefined;
    }
    if (address_proof_image) {
      addressProofUrl = (await uploadTutorImage(address_proof_image, 'addr-proof')) || undefined;
    }

    // Sanitize integer fields - convert empty strings to proper defaults
    const safeInt = (val: any, defaultVal: number | undefined = undefined): number | undefined => {
      if (val === '' || val === null || val === undefined) return defaultVal;
      const parsed = Number(val);
      return isNaN(parsed) ? defaultVal : parsed;
    };

    // Create tutor profile
    const tutor = await HomeTutor.create({
      user_id: userId,
      full_name,
      email,
      phone,
      alternate_phone: alternate_phone || undefined,
      gender,
      date_of_birth: date_of_birth ? new Date(date_of_birth) : undefined,
      profile_image: profileImageUrl,
      tutor_type,
      current_occupation: current_occupation || undefined,
      institution_name: institution_name || undefined,
      city,
      state,
      area,
      pincode,
      full_address: full_address || undefined,
      service_radius_km: safeInt(service_radius_km, 5),
      subjects: JSON.stringify(subjects),
      classes: JSON.stringify(classes),
      boards: JSON.stringify(boards),
      languages: JSON.stringify(languages),
      experience_years: safeInt(experience_years, 0) as number,
      highest_qualification,
      qualification_details: qualification_details || undefined,
      specializations: specializations ? JSON.stringify(specializations) : undefined,
      achievements: achievements || undefined,
      id_proof_type: id_proof_type || undefined,
      id_proof_number: id_proof_number || undefined,
      id_proof_image: idProofUrl,
      education_proof_image: educationProofUrl,
      address_proof_image: addressProofUrl,
      hourly_rate: safeInt(hourly_rate, 300) as number,
      monthly_rate: safeInt(monthly_rate, undefined),
      is_negotiable,
      demo_class_free,
      available_days: JSON.stringify(available_days || []),
      available_time_slots: JSON.stringify(available_time_slots || {}),
      max_students: safeInt(max_students, 10),
      bio,
      teaching_methodology: teaching_methodology || undefined,
      why_choose_me: why_choose_me || undefined,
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

  } catch (error: any) {
    logger.error('Error registering home tutor:', error?.message || error);
    res.status(500).json({
      success: false,
      message: error?.message || 'Failed to register as home tutor'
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

    // Process profile image if updated — upload to Cloudinary
    if (updateData.profile_image && updateData.profile_image.startsWith('data:image')) {
      updateData.profile_image = await uploadTutorImage(updateData.profile_image, 'profile');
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
      include: [{
        model: User,
        as: 'user',
        attributes: [],
        include: [{
          model: UserProfile,
          as: 'profile',
          attributes: ['avatarUrl'],
        }],
      }],
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]]
    });

    /**
     * Resolve the best available profile image for a tutor:
     * 1. Cloudinary URL (starts with https://) — preferred
     * 2. User's student profile avatarUrl — fallback
     * 3. null — frontend shows initials
     */
    const resolveProfileImage = (tutor: any): string | null => {
      const img = tutor.profile_image;
      // If it's a full Cloudinary/external URL, use it directly
      if (img && (img.startsWith('https://') || img.startsWith('http://'))) return img;
      // If it's a stale local path (/uploads/...), ignore — file won't exist on Render
      // Fall back to student avatar
      const avatar = tutor.user?.profile?.avatarUrl;
      if (avatar) return avatar;
      return null;
    };

    const viewer = (req as AuthRequest).user;
    // Parse JSON fields for response and apply public-safe PII whitelist unless owner/admin
    const parsedTutors = tutors.map(tutor => {
      const tutorData = tutor.toJSON();
      const shaped = {
        ...tutorData,
        profile_image: resolveProfileImage(tutorData),
        subjects: JSON.parse(tutor.subjects || '[]'),
        classes: JSON.parse(tutor.classes || '[]'),
        boards: JSON.parse(tutor.boards || '[]'),
        languages: JSON.parse(tutor.languages || '[]'),
        available_days: JSON.parse(tutor.available_days || '[]'),
        available_time_slots: JSON.parse(tutor.available_time_slots || '{}'),
        specializations: tutor.specializations ? JSON.parse(tutor.specializations) : [],
        user: undefined, // don't leak joined user data to client
      };
      return shapePublicHomeTutor(shaped, viewer);
    });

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
      },
      include: [{
        model: User,
        as: 'user',
        attributes: [],
        include: [{
          model: UserProfile,
          as: 'profile',
          attributes: ['avatarUrl'],
        }],
      }],
    });

    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found'
      });
    }

    // Increment profile views
    await tutor.increment('profile_views');

    const raw = tutor.toJSON() as any;
    // Resolve best profile image (Cloudinary URL > student avatar > null)
    let profileImage = raw.profile_image;
    if (!profileImage || (!profileImage.startsWith('https://') && !profileImage.startsWith('http://'))) {
      profileImage = raw.user?.profile?.avatarUrl || null;
    }

    const viewer = (req as AuthRequest).user;
    // Parse JSON fields and apply public-safe PII whitelist unless owner/admin
    const tutorData = shapePublicHomeTutor({
      ...raw,
      profile_image: profileImage,
      subjects: JSON.parse(tutor.subjects || '[]'),
      classes: JSON.parse(tutor.classes || '[]'),
      boards: JSON.parse(tutor.boards || '[]'),
      languages: JSON.parse(tutor.languages || '[]'),
      available_days: JSON.parse(tutor.available_days || '[]'),
      available_time_slots: JSON.parse(tutor.available_time_slots || '{}'),
      specializations: tutor.specializations ? JSON.parse(tutor.specializations) : [],
      user: undefined, // don't leak joined user data
    }, viewer);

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

/**
 * Get Pre-Fill Data from Student Profile
 * Maps student profile fields to the tutor registration form
 */
export const getPreFillData = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Get user basic info
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get user profile (student data)
    const profile = await UserProfile.findOne({ where: { userId } });

    // Build pre-fill data by mapping student profile fields to tutor form fields
    const preFillData: Record<string, any> = {
      email: user.email || '',
      phone: user.phone || '',
    };

    if (profile) {
      // Name from profile
      const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim();
      if (fullName) preFillData.full_name = fullName;
      // Personal info
      if (profile.dateOfBirth) {
        const dob = new Date(profile.dateOfBirth);
        preFillData.date_of_birth = dob.toISOString().split('T')[0];
      }
      if (profile.gender) preFillData.gender = profile.gender;
      if (profile.avatarUrl) preFillData.profile_image_url = profile.avatarUrl;

      // Location
      if (profile.city) preFillData.city = profile.city;
      if (profile.state) preFillData.state = profile.state;
      if (profile.pincode) preFillData.pincode = profile.pincode;

      // Education mapping
      if (profile.educationLevel) {
        const educationMap: Record<string, string> = {
          '10th': 'High School',
          '11th': '12th Pass',
          '12th': '12th Pass',
          'graduation': 'Graduate',
          'postgraduation': 'Post Graduate'
        };
        preFillData.highest_qualification = educationMap[profile.educationLevel] || '';
      }
      if (profile.board) {
        preFillData.boards = [profile.board];
      }
      if (profile.schoolCollege) {
        preFillData.institution_name = profile.schoolCollege;
      }

      // Subjects from student's strong subjects
      if (profile.strongSubjects) {
        try {
          const subjects = JSON.parse(profile.strongSubjects);
          if (Array.isArray(subjects) && subjects.length > 0) {
            preFillData.subjects = subjects;
          }
        } catch (e) { /* ignore parse errors */ }
      }

      // Languages
      if (profile.languagesKnown) {
        try {
          const langs = JSON.parse(profile.languagesKnown);
          if (Array.isArray(langs)) {
            // Handle both string[] and {language, proficiency}[] formats
            preFillData.languages = langs.map((l: any) =>
              typeof l === 'string' ? l : l.language || ''
            ).filter(Boolean);
          }
        } catch (e) { /* ignore parse errors */ }
      }

      // Current class → tutor_type hint
      if (profile.educationLevel === 'graduation' || profile.educationLevel === 'postgraduation') {
        preFillData.tutor_type = 'student';
        preFillData.current_occupation = 'College Student';
      }
    }

    logger.info(`Pre-fill data fetched for user ${userId}`);

    res.json({
      success: true,
      data: preFillData
    });

  } catch (error: any) {
    logger.error('Error fetching pre-fill data:', error?.message || error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pre-fill data'
    });
  }
};

// =====================================================
// REVIEW ENDPOINTS
// =====================================================

/**
 * Submit or update a review for a tutor
 * POST /api/v1/home-tutors/:tutorId/reviews
 */
export const submitReview = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { tutorId } = req.params;
    const { rating, review_text } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }
    if (review_text) {
      const check = validateUgcText(review_text, 'Review text', { minLength: 3, maxUrls: 0 });
      if (!check.ok) {
        return res.status(400).json({ success: false, message: check.reason });
      }
    }

    // Ensure tutor exists and is approved
    const tutor = await HomeTutor.findByPk(tutorId);
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }
    if (tutor.verification_status !== VerificationStatus.APPROVED) {
      return res.status(400).json({ success: false, message: 'Cannot review an unapproved tutor' });
    }

    // Prevent self-review
    if (tutor.user_id === userId) {
      return res.status(400).json({ success: false, message: 'You cannot review yourself' });
    }

    // Upsert: update if already reviewed, else create
    const existing = await TutorReview.findOne({
      where: { tutor_id: tutorId, user_id: userId }
    });

    let review;
    if (existing) {
      existing.rating = rating;
      existing.review_text = review_text || existing.review_text;
      await existing.save();
      review = existing;
    } else {
      review = await TutorReview.create({
        tutor_id: tutorId,
        user_id: userId,
        rating,
        review_text: review_text || null,
      });
    }

    // The DB trigger auto-updates home_tutors.rating & total_reviews
    // But we also refresh it manually for immediate response
    await tutor.reload();

    logger.info(`Review submitted by user ${userId} for tutor ${tutorId}: ${rating} stars`);

    res.status(existing ? 200 : 201).json({
      success: true,
      message: existing ? 'Review updated successfully' : 'Review submitted successfully',
      data: {
        review,
        tutor_rating: tutor.rating,
        tutor_total_reviews: tutor.total_reviews,
      }
    });

  } catch (error: any) {
    logger.error('Error submitting review:', error?.message || error);
    if (error?.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ success: false, message: 'You have already reviewed this tutor' });
    }
    res.status(500).json({ success: false, message: 'Failed to submit review' });
  }
};

/**
 * Get reviews for a tutor (public)
 * GET /api/v1/home-tutors/:tutorId/reviews
 */
export const getTutorReviews = async (req: Request, res: Response) => {
  try {
    const { tutorId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;

    const viewer = (req as AuthRequest).user;
    const { count, rows: reviews } = await TutorReview.findAndCountAll({
      where: { tutor_id: tutorId },
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'name'],
        }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    res.json({
      success: true,
      data: {
        reviews: reviews.map((rev) => shapePublicTutorReview(rev, viewer)),
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        }
      }
    });

  } catch (error: any) {
    logger.error('Error fetching tutor reviews:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to fetch reviews' });
  }
};

/**
 * Delete own review
 * DELETE /api/v1/home-tutors/:tutorId/reviews
 */
export const deleteReview = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { tutorId } = req.params;

    const review = await TutorReview.findOne({
      where: { tutor_id: tutorId, user_id: userId }
    });

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    await review.destroy();

    // Reload tutor to get updated rating
    const tutor = await HomeTutor.findByPk(tutorId);

    logger.info(`Review deleted by user ${userId} for tutor ${tutorId}`);

    res.json({
      success: true,
      message: 'Review deleted successfully',
      data: {
        tutor_rating: tutor?.rating || 0,
        tutor_total_reviews: tutor?.total_reviews || 0,
      }
    });

  } catch (error: any) {
    logger.error('Error deleting review:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to delete review' });
  }
};

/**
 * Report an abusive or inaccurate tutor review for moderation
 * POST /api/v1/home-tutors/:tutorId/reviews/report
 */
export const reportTutorReview = async (req: Request, res: Response) => {
  try {
    const { tutorId } = req.params;
    const parsed = normalizeReportPayload(req.body || {});
    if (!parsed.ok) {
      return res.status(400).json({ success: false, message: parsed.error });
    }

    const tutor = await HomeTutor.findByPk(tutorId);
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }

    logger.warn('[UGC_REPORT][tutor_review]', {
      tutorId,
      reviewId: req.body?.reviewId || null,
      reason: parsed.reason,
      details: parsed.details,
      reporterIp: req.ip,
    });

    return res.status(202).json({
      success: true,
      message: 'Tutor review report submitted for editorial moderation.',
    });
  } catch (error: any) {
    logger.error('Error reporting tutor review:', error?.message || error);
    return res.status(500).json({ success: false, message: 'Failed to submit report' });
  }
};
