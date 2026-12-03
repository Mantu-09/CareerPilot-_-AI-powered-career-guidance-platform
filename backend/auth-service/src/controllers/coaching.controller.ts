import { Request, Response } from 'express';
import { Op, fn, col } from 'sequelize';
import { Coaching, CoachingCourse, CoachingReview, SavedCoaching, initCoachingModels } from '../models/Coaching.model';
import { sequelize } from '../config/database';
import { shapePublicCoachingDetail, shapePublicCoachingReview } from '../utils/publicPiiSanitizer';

function ensureCoachingModelsInitialized(): void {
  if (!Coaching.sequelize) {
    initCoachingModels(sequelize);
  }
}

function isMissingRelationError(error: any): boolean {
  const code = error?.original?.code || error?.parent?.code || error?.code;
  const msg = String(error?.message || '');
  return code === '42P01' || /does not exist|no such table/i.test(msg);
}

const PUBLIC_COACHING_SORT_FIELDS = new Set([
  'overallRating',
  'totalReviews',
  'averageFees',
  'minFees',
  'name',
  'createdAt',
  'nationalRank',
]);

const PUBLIC_REVIEW_SORT_FIELDS = new Set(['createdAt', 'overallRating', 'helpfulCount']);

// Helper function to generate slug
const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
};

// ============================================
// COACHING INSTITUTE CONTROLLERS
// ============================================

// Get all coaching institutes with pagination and filters (Admin)
export const getAllCoachingInstitutes = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      type,
      category,
      city,
      state,
      isActive,
      isFeatured,
      isVerified,
      courseMode,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } },
        { state: { [Op.iLike]: `%${search}%` } },
        { primaryExam: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (type) where.type = type;
    if (category) where.category = category;
    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (state) where.state = { [Op.iLike]: `%${state}%` };
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (isFeatured !== undefined) where.isFeatured = isFeatured === 'true';
    if (isVerified !== undefined) where.isVerified = isVerified === 'true';
    if (courseMode) where.courseMode = courseMode;

    const { count, rows } = await Coaching.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]],
      include: [
        {
          model: CoachingCourse,
          as: 'courses',
          attributes: ['id', 'name', 'examType', 'fees'],
          required: false,
        },
      ],
    });

    res.json({
      success: true,
      data: {
        institutes: rows,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching coaching institutes:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch coaching institutes' });
  }
};

// Get single coaching institute by ID (Admin)
export const getCoachingInstituteById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const institute = await Coaching.findByPk(id, {
      include: [
        {
          model: CoachingCourse,
          as: 'courses',
        },
        {
          model: CoachingReview,
          as: 'reviews',
          where: { isApproved: true },
          required: false,
          limit: 10,
          order: [['createdAt', 'DESC']],
        },
      ],
    });

    if (!institute) {
      return res.status(404).json({ success: false, message: 'Coaching institute not found' });
    }

    res.json({ success: true, data: institute });
  } catch (error) {
    console.error('Error fetching coaching institute:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch coaching institute' });
  }
};

// Create new coaching institute (Admin)
export const createCoachingInstitute = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    
    // Generate slug if not provided
    if (!data.slug) {
      data.slug = generateSlug(data.name);
    }

    // Check for duplicate slug
    const existingInstitute = await Coaching.findOne({ where: { slug: data.slug } });
    if (existingInstitute) {
      data.slug = `${data.slug}-${Date.now()}`;
    }

    const institute = await Coaching.create(data);
    res.status(201).json({ success: true, data: institute, message: 'Coaching institute created successfully' });
  } catch (error) {
    console.error('Error creating coaching institute:', error);
    res.status(500).json({ success: false, message: 'Failed to create coaching institute' });
  }
};

// Update coaching institute (Admin)
export const updateCoachingInstitute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const institute = await Coaching.findByPk(id);
    if (!institute) {
      return res.status(404).json({ success: false, message: 'Coaching institute not found' });
    }

    // Regenerate slug if name changed
    if (data.name && data.name !== institute.name && !data.slug) {
      data.slug = generateSlug(data.name);
      const existingInstitute = await Coaching.findOne({ 
        where: { slug: data.slug, id: { [Op.ne]: id } } 
      });
      if (existingInstitute) {
        data.slug = `${data.slug}-${Date.now()}`;
      }
    }

    await institute.update(data);
    res.json({ success: true, data: institute, message: 'Coaching institute updated successfully' });
  } catch (error) {
    console.error('Error updating coaching institute:', error);
    res.status(500).json({ success: false, message: 'Failed to update coaching institute' });
  }
};

// Delete coaching institute (Admin)
export const deleteCoachingInstitute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const institute = await Coaching.findByPk(id);
    if (!institute) {
      return res.status(404).json({ success: false, message: 'Coaching institute not found' });
    }

    await institute.destroy();
    res.json({ success: true, message: 'Coaching institute deleted successfully' });
  } catch (error) {
    console.error('Error deleting coaching institute:', error);
    res.status(500).json({ success: false, message: 'Failed to delete coaching institute' });
  }
};

// Toggle coaching institute status (Admin)
export const toggleCoachingInstituteStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { field } = req.body; // isActive, isFeatured, isVerified, isPremium

    const institute = await Coaching.findByPk(id);
    if (!institute) {
      return res.status(404).json({ success: false, message: 'Coaching institute not found' });
    }

    const validFields = ['isActive', 'isFeatured', 'isVerified', 'isPremium'];
    if (!validFields.includes(field)) {
      return res.status(400).json({ success: false, message: 'Invalid field' });
    }

    const currentValue = (institute as any)[field];
    await institute.update({ [field]: !currentValue });

    res.json({ 
      success: true, 
      data: institute, 
      message: `${field} ${!currentValue ? 'enabled' : 'disabled'} successfully` 
    });
  } catch (error) {
    console.error('Error toggling coaching institute status:', error);
    res.status(500).json({ success: false, message: 'Failed to toggle status' });
  }
};

// Bulk update coaching institutes (Admin)
export const bulkUpdateCoachingInstitutes = async (req: Request, res: Response) => {
  try {
    const { ids, data } = req.body;

    await Coaching.update(data, { where: { id: { [Op.in]: ids } } });
    res.json({ success: true, message: `${ids.length} coaching institutes updated successfully` });
  } catch (error) {
    console.error('Error bulk updating coaching institutes:', error);
    res.status(500).json({ success: false, message: 'Failed to bulk update coaching institutes' });
  }
};

// Bulk delete coaching institutes (Admin)
export const bulkDeleteCoachingInstitutes = async (req: Request, res: Response) => {
  try {
    const { ids } = req.body;

    await Coaching.destroy({ where: { id: { [Op.in]: ids } } });
    res.json({ success: true, message: `${ids.length} coaching institutes deleted successfully` });
  } catch (error) {
    console.error('Error bulk deleting coaching institutes:', error);
    res.status(500).json({ success: false, message: 'Failed to bulk delete coaching institutes' });
  }
};

// ============================================
// COACHING COURSE CONTROLLERS
// ============================================

// Get all courses with pagination (Admin)
export const getAllCoachingCourses = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      coachingId,
      examType,
      mode,
      batchType,
      isActive,
      enrollmentOpen,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { examType: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (coachingId) where.coachingId = coachingId;
    if (examType) where.examType = examType;
    if (mode) where.mode = mode;
    if (batchType) where.batchType = batchType;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (enrollmentOpen !== undefined) where.enrollmentOpen = enrollmentOpen === 'true';

    const { count, rows } = await CoachingCourse.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]],
      include: [
        {
          model: Coaching,
          as: 'coaching',
          attributes: ['id', 'name', 'city', 'state'],
        },
      ],
    });

    res.json({
      success: true,
      data: {
        courses: rows,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching coaching courses:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch coaching courses' });
  }
};

// Get single course (Admin)
export const getCoachingCourseById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const course = await CoachingCourse.findByPk(id, {
      include: [
        {
          model: Coaching,
          as: 'coaching',
        },
      ],
    });

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    res.json({ success: true, data: course });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch course' });
  }
};

// Create course (Admin)
export const createCoachingCourse = async (req: Request, res: Response) => {
  try {
    const data = req.body;

    // Verify coaching institute exists
    const institute = await Coaching.findByPk(data.coachingId);
    if (!institute) {
      return res.status(404).json({ success: false, message: 'Coaching institute not found' });
    }

    // Generate slug
    if (!data.slug) {
      data.slug = generateSlug(`${institute.name}-${data.name}`);
    }

    const course = await CoachingCourse.create(data);
    res.status(201).json({ success: true, data: course, message: 'Course created successfully' });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ success: false, message: 'Failed to create course' });
  }
};

// Update course (Admin)
export const updateCoachingCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const course = await CoachingCourse.findByPk(id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    await course.update(data);
    res.json({ success: true, data: course, message: 'Course updated successfully' });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ success: false, message: 'Failed to update course' });
  }
};

// Delete course (Admin)
export const deleteCoachingCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const course = await CoachingCourse.findByPk(id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    await course.destroy();
    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ success: false, message: 'Failed to delete course' });
  }
};

// ============================================
// COACHING REVIEW CONTROLLERS
// ============================================

// Get all reviews with pagination (Admin)
export const getAllCoachingReviews = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      coachingId,
      isApproved,
      isRejected,
      minRating,
      maxRating,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { review: { [Op.iLike]: `%${search}%` } },
        { title: { [Op.iLike]: `%${search}%` } },
        { userName: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (coachingId) where.coachingId = coachingId;
    if (isApproved !== undefined) where.isApproved = isApproved === 'true';
    if (isRejected !== undefined) where.isRejected = isRejected === 'true';
    if (minRating) where.overallRating = { ...where.overallRating, [Op.gte]: Number(minRating) };
    if (maxRating) where.overallRating = { ...where.overallRating, [Op.lte]: Number(maxRating) };

    const { count, rows } = await CoachingReview.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]],
      include: [
        {
          model: Coaching,
          as: 'coaching',
          attributes: ['id', 'name', 'city'],
        },
      ],
    });

    res.json({
      success: true,
      data: {
        reviews: rows,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching coaching reviews:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch coaching reviews' });
  }
};

// Approve review (Admin)
export const approveCoachingReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const review = await CoachingReview.findByPk(id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    await review.update({ isApproved: true, isRejected: false });

    // Update coaching institute ratings
    await updateCoachingRatings(review.coachingId);

    res.json({ success: true, message: 'Review approved successfully' });
  } catch (error) {
    console.error('Error approving review:', error);
    res.status(500).json({ success: false, message: 'Failed to approve review' });
  }
};

// Reject review (Admin)
export const rejectCoachingReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const review = await CoachingReview.findByPk(id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    await review.update({ isRejected: true, isApproved: false, rejectionReason: reason });
    res.json({ success: true, message: 'Review rejected successfully' });
  } catch (error) {
    console.error('Error rejecting review:', error);
    res.status(500).json({ success: false, message: 'Failed to reject review' });
  }
};

// Delete review (Admin)
export const deleteCoachingReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const review = await CoachingReview.findByPk(id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const coachingId = review.coachingId;
    await review.destroy();

    // Update coaching institute ratings
    await updateCoachingRatings(coachingId);

    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ success: false, message: 'Failed to delete review' });
  }
};

// Helper function to update coaching ratings
async function updateCoachingRatings(coachingId: string) {
  try {
    const reviews = await CoachingReview.findAll({
      where: { coachingId, isApproved: true },
    });

    if (reviews.length === 0) {
      await Coaching.update(
        { overallRating: 0, totalReviews: 0 },
        { where: { id: coachingId } }
      );
      return;
    }

    const avgRatings = {
      overallRating: 0,
      facultyRating: 0,
      infrastructureRating: 0,
      studyMaterialRating: 0,
      resultRating: 0,
      valueForMoneyRating: 0,
      supportRating: 0,
    };

    let counts = {
      faculty: 0,
      infrastructure: 0,
      studyMaterial: 0,
      result: 0,
      valueForMoney: 0,
      support: 0,
    };

    reviews.forEach((review) => {
      avgRatings.overallRating += Number(review.overallRating);
      if (review.facultyRating) { avgRatings.facultyRating += Number(review.facultyRating); counts.faculty++; }
      if (review.infrastructureRating) { avgRatings.infrastructureRating += Number(review.infrastructureRating); counts.infrastructure++; }
      if (review.studyMaterialRating) { avgRatings.studyMaterialRating += Number(review.studyMaterialRating); counts.studyMaterial++; }
      if (review.resultRating) { avgRatings.resultRating += Number(review.resultRating); counts.result++; }
      if (review.valueForMoneyRating) { avgRatings.valueForMoneyRating += Number(review.valueForMoneyRating); counts.valueForMoney++; }
      if (review.supportRating) { avgRatings.supportRating += Number(review.supportRating); counts.support++; }
    });

    const updateData: Record<string, number> = {
      overallRating: avgRatings.overallRating / reviews.length,
      totalReviews: reviews.length,
    };

    if (counts.faculty > 0) updateData.facultyRating = avgRatings.facultyRating / counts.faculty;
    if (counts.infrastructure > 0) updateData.infrastructureRating = avgRatings.infrastructureRating / counts.infrastructure;
    if (counts.studyMaterial > 0) updateData.studyMaterialRating = avgRatings.studyMaterialRating / counts.studyMaterial;
    if (counts.result > 0) updateData.resultRating = avgRatings.resultRating / counts.result;
    if (counts.valueForMoney > 0) updateData.valueForMoneyRating = avgRatings.valueForMoneyRating / counts.valueForMoney;
    if (counts.support > 0) updateData.supportRating = avgRatings.supportRating / counts.support;

    await Coaching.update(updateData, { where: { id: coachingId } });
  } catch (error) {
    console.error('Error updating coaching ratings:', error);
  }
}

// ============================================
// PUBLIC API CONTROLLERS
// ============================================

// Get all coaching institutes (Public)
export const getPublicCoachingInstitutes = async (req: Request, res: Response) => {
  try {
    ensureCoachingModelsInitialized();
    const {
      page = 1,
      limit = 12,
      search,
      type,
      category,
      city,
      state,
      courseMode,
      minFees,
      maxFees,
      minRating,
      examType,
      hasOnlineClasses,
      hasHostel,
      hasScholarship,
      sortBy = 'overallRating',
      sortOrder = 'DESC'
    } = req.query;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
    const offset = (pageNum - 1) * limitNum;
    const safeSortBy = PUBLIC_COACHING_SORT_FIELDS.has(String(sortBy)) ? String(sortBy) : 'overallRating';
    const safeSortOrder = String(sortOrder).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const where: any = { isActive: true };

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } },
        { state: { [Op.iLike]: `%${search}%` } },
        { primaryExam: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (type) where.type = type;
    if (category) where.category = category;
    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (state) where.state = { [Op.iLike]: `%${state}%` };
    if (courseMode) where.courseMode = courseMode;
    if (minFees) where.averageFees = { ...where.averageFees, [Op.gte]: Number(minFees) };
    if (maxFees) where.averageFees = { ...where.averageFees, [Op.lte]: Number(maxFees) };
    if (minRating) where.overallRating = { [Op.gte]: Number(minRating) };
    if (hasOnlineClasses === 'true') where.hasOnlineClasses = true;
    if (hasHostel === 'true') where.hasHostel = true;
    if (hasScholarship === 'true') where.scholarshipAvailable = true;

    // Filter by exam type using JSONB contains
    if (examType) {
      where.examsCovered = { [Op.contains]: [examType] };
    }

    const { count, rows } = await Coaching.findAndCountAll({
      where,
      limit: limitNum,
      offset,
      order: [[safeSortBy, safeSortOrder]],
      attributes: [
        'id', 'name', 'slug', 'shortName', 'tagline', 'type', 'category',
        'city', 'state', 'logo', 'coverImage', 'primaryExam', 'examsCovered',
        'courseMode', 'hasOnlineClasses', 'totalCenters', 'feeRange', 'averageFees',
        'scholarshipAvailable', 'totalSelections', 'successRate', 'overallRating',
        'totalReviews', 'isFeatured', 'isVerified', 'isPremium'
      ],
    });

    const viewer = (req as any).user;
    res.json({
      success: true,
      data: {
        institutes: rows.map((r) => shapePublicCoachingDetail(r, viewer)),
        pagination: {
          total: count,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(count / limitNum),
        },
      },
    });
  } catch (error) {
    if (isMissingRelationError(error)) {
      const pageNum = Math.max(1, Number(req.query.page) || 1);
      const limitNum = Math.min(100, Math.max(1, Number(req.query.limit) || 12));
      return res.json({
        success: true,
        data: {
          institutes: [],
          pagination: { total: 0, page: pageNum, limit: limitNum, totalPages: 0 },
        },
      });
    }
    console.error('Error fetching public coaching institutes:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch coaching institutes' });
  }
};

// Get single coaching institute by slug (Public)
export const getPublicCoachingBySlug = async (req: Request, res: Response) => {
  try {
    ensureCoachingModelsInitialized();
    const { slug } = req.params;
    const viewer = (req as any).user;

    const institute = await Coaching.findOne({
      where: { slug, isActive: true },
      include: [
        {
          model: CoachingCourse,
          as: 'courses',
          where: { isActive: true },
          required: false,
        },
        {
          model: CoachingReview,
          as: 'reviews',
          where: { isApproved: true },
          required: false,
          limit: 10,
          order: [['createdAt', 'DESC']],
        },
      ],
    });

    if (!institute) {
      return res.status(404).json({ success: false, message: 'Coaching institute not found' });
    }

    res.json({ success: true, data: shapePublicCoachingDetail(institute, viewer) });
  } catch (error) {
    if (isMissingRelationError(error)) {
      return res.status(404).json({ success: false, message: 'Coaching institute not found' });
    }
    console.error('Error fetching coaching institute:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch coaching institute' });
  }
};

// Get featured coaching institutes (Public)
export const getFeaturedCoachingInstitutes = async (req: Request, res: Response) => {
  try {
    ensureCoachingModelsInitialized();
    const limitNum = Math.min(50, Math.max(1, Number(req.query.limit) || 6));

    const institutes = await Coaching.findAll({
      where: { isActive: true, isFeatured: true },
      limit: limitNum,
      order: [['overallRating', 'DESC']],
      attributes: [
        'id', 'name', 'slug', 'shortName', 'tagline', 'type', 'category',
        'city', 'state', 'logo', 'coverImage', 'primaryExam', 'examsCovered',
        'feeRange', 'totalSelections', 'successRate', 'overallRating',
        'totalReviews', 'isVerified', 'isPremium'
      ],
    });

    res.json({ success: true, data: institutes });
  } catch (error) {
    if (isMissingRelationError(error)) {
      return res.json({ success: true, data: [] });
    }
    console.error('Error fetching featured coaching institutes:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch featured coaching institutes' });
  }
};

// Get top coaching institutes by category (Public)
export const getTopCoachingInstitutes = async (req: Request, res: Response) => {
  try {
    ensureCoachingModelsInitialized();
    const { type, category, limit = 10 } = req.query;
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
    
    const where: any = { isActive: true };
    if (type) where.type = type;
    if (category) where.category = category;

    const institutes = await Coaching.findAll({
      where,
      limit: limitNum,
      order: [['nationalRank', 'ASC'], ['overallRating', 'DESC']],
      attributes: [
        'id', 'name', 'slug', 'type', 'category', 'city', 'state',
        'logo', 'primaryExam', 'totalSelections', 'successRate',
        'overallRating', 'totalReviews', 'nationalRank', 'isVerified'
      ],
    });

    res.json({ success: true, data: institutes });
  } catch (error) {
    if (isMissingRelationError(error)) {
      return res.json({ success: true, data: [] });
    }
    console.error('Error fetching top coaching institutes:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch top coaching institutes' });
  }
};

// Get coaching courses by institute (Public)
export const getPublicCoachingCourses = async (req: Request, res: Response) => {
  try {
    ensureCoachingModelsInitialized();
    const { coachingId } = req.params;
    const { examType, mode, enrollmentOpen } = req.query;

    const where: any = { coachingId, isActive: true };
    if (examType) where.examType = examType;
    if (mode) where.mode = mode;
    if (enrollmentOpen !== undefined) where.enrollmentOpen = enrollmentOpen === 'true';

    const courses = await CoachingCourse.findAll({
      where,
      order: [['isPopular', 'DESC'], ['fees', 'ASC']],
    });

    res.json({ success: true, data: courses });
  } catch (error) {
    if (isMissingRelationError(error)) {
      return res.json({ success: true, data: [] });
    }
    console.error('Error fetching coaching courses:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch coaching courses' });
  }
};

// Get coaching reviews (Public)
export const getPublicCoachingReviews = async (req: Request, res: Response) => {
  try {
    ensureCoachingModelsInitialized();
    const { coachingId } = req.params;
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
    const viewer = (req as any).user;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
    const offset = (pageNum - 1) * limitNum;
    const safeSortBy = PUBLIC_REVIEW_SORT_FIELDS.has(String(sortBy)) ? String(sortBy) : 'createdAt';
    const safeSortOrder = String(sortOrder).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const { count, rows } = await CoachingReview.findAndCountAll({
      where: { coachingId, isApproved: true },
      limit: limitNum,
      offset,
      order: [[safeSortBy, safeSortOrder]],
    });

    res.json({
      success: true,
      data: {
        reviews: rows.map((r) => shapePublicCoachingReview(r, viewer)),
        pagination: {
          total: count,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(count / limitNum),
        },
      },
    });
  } catch (error) {
    if (isMissingRelationError(error)) {
      const pageNum = Math.max(1, Number(req.query.page) || 1);
      const limitNum = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
      return res.json({
        success: true,
        data: {
          reviews: [],
          pagination: { total: 0, page: pageNum, limit: limitNum, totalPages: 0 },
        },
      });
    }
    console.error('Error fetching coaching reviews:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch coaching reviews' });
  }
};

// Submit coaching review (User)
export const submitCoachingReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { coachingId } = req.params;
    const data = req.body;

    // Check if coaching institute exists
    const institute = await Coaching.findByPk(coachingId);
    if (!institute) {
      return res.status(404).json({ success: false, message: 'Coaching institute not found' });
    }

    // Check for existing review
    const existingReview = await CoachingReview.findOne({
      where: { coachingId, userId },
    });

    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this coaching institute' });
    }

    const review = await CoachingReview.create({
      ...data,
      coachingId,
      userId,
      isApproved: false, // Requires admin approval
    });

    res.status(201).json({ 
      success: true, 
      data: review, 
      message: 'Review submitted successfully. It will be visible after admin approval.' 
    });
  } catch (error) {
    console.error('Error submitting coaching review:', error);
    res.status(500).json({ success: false, message: 'Failed to submit review' });
  }
};

// ============================================
// USER WISHLIST CONTROLLERS
// ============================================

// Get user's saved coaching institutes
export const getSavedCoachingInstitutes = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const savedItems = await SavedCoaching.findAll({
      where: { userId },
      include: [
        {
          model: Coaching,
          as: 'coaching',
          attributes: [
            'id', 'name', 'slug', 'type', 'category', 'city', 'state',
            'logo', 'primaryExam', 'feeRange', 'overallRating', 'totalReviews',
            'isFeatured', 'isVerified'
          ],
        },
      ],
      order: [['priority', 'DESC'], ['createdAt', 'DESC']],
    });

    res.json({ success: true, data: savedItems });
  } catch (error) {
    console.error('Error fetching saved coaching institutes:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch saved coaching institutes' });
  }
};

// Save/unsave coaching institute
export const toggleSaveCoaching = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { coachingId } = req.params;
    const { notes, interestedCourse, priority } = req.body;

    // Check if already saved
    const existingSave = await SavedCoaching.findOne({
      where: { userId, coachingId },
    });

    if (existingSave) {
      await existingSave.destroy();
      return res.json({ success: true, saved: false, message: 'Coaching institute removed from saved list' });
    }

    // Check if coaching institute exists
    const institute = await Coaching.findByPk(coachingId);
    if (!institute) {
      return res.status(404).json({ success: false, message: 'Coaching institute not found' });
    }

    await SavedCoaching.create({
      userId,
      coachingId,
      notes,
      interestedCourse,
      priority,
    });

    res.json({ success: true, saved: true, message: 'Coaching institute saved successfully' });
  } catch (error) {
    console.error('Error toggling save coaching:', error);
    res.status(500).json({ success: false, message: 'Failed to save coaching institute' });
  }
};

// Update saved coaching notes
export const updateSavedCoaching = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;
    const { notes, interestedCourse, priority } = req.body;

    const savedItem = await SavedCoaching.findOne({
      where: { id, userId },
    });

    if (!savedItem) {
      return res.status(404).json({ success: false, message: 'Saved coaching not found' });
    }

    await savedItem.update({ notes, interestedCourse, priority });
    res.json({ success: true, data: savedItem, message: 'Saved coaching updated successfully' });
  } catch (error) {
    console.error('Error updating saved coaching:', error);
    res.status(500).json({ success: false, message: 'Failed to update saved coaching' });
  }
};

// ============================================
// STATISTICS CONTROLLERS (Admin)
// ============================================

// Get coaching statistics
export const getCoachingStatistics = async (req: Request, res: Response) => {
  try {
    // Total institutes
    const totalInstitutes = await Coaching.count();
    const activeInstitutes = await Coaching.count({ where: { isActive: true } });
    const featuredInstitutes = await Coaching.count({ where: { isFeatured: true } });
    const verifiedInstitutes = await Coaching.count({ where: { isVerified: true } });
    const premiumInstitutes = await Coaching.count({ where: { isPremium: true } });

    // By type
    const institutesByType = await Coaching.findAll({
      attributes: ['type', [fn('COUNT', col('id')), 'count']],
      group: ['type'],
      raw: true,
    });

    // By category
    const institutesByCategory = await Coaching.findAll({
      attributes: ['category', [fn('COUNT', col('id')), 'count']],
      group: ['category'],
      raw: true,
    });

    // By state
    const institutesByState = await Coaching.findAll({
      attributes: ['state', [fn('COUNT', col('id')), 'count']],
      group: ['state'],
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 10,
      raw: true,
    });

    // By city
    const institutesByCity = await Coaching.findAll({
      attributes: ['city', [fn('COUNT', col('id')), 'count']],
      group: ['city'],
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 10,
      raw: true,
    });

    // By course mode
    const institutesByCourseMode = await Coaching.findAll({
      attributes: ['courseMode', [fn('COUNT', col('id')), 'count']],
      group: ['courseMode'],
      raw: true,
    });

    // Courses statistics
    const totalCourses = await CoachingCourse.count();
    const activeCourses = await CoachingCourse.count({ where: { isActive: true } });
    const enrollmentOpenCourses = await CoachingCourse.count({ where: { enrollmentOpen: true } });

    // Reviews statistics
    const totalReviews = await CoachingReview.count();
    const pendingReviews = await CoachingReview.count({ where: { isApproved: false, isRejected: false } });
    const approvedReviews = await CoachingReview.count({ where: { isApproved: true } });
    const rejectedReviews = await CoachingReview.count({ where: { isRejected: true } });

    // Average rating
    const avgRatingResult = await Coaching.findOne({
      attributes: [[fn('AVG', col('overall_rating')), 'avgRating']],
      where: { isActive: true },
      raw: true,
    });

    // Saved coaching count
    const totalSavedCoaching = await SavedCoaching.count();

    // Recent activity
    const recentInstitutes = await Coaching.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'name', 'city', 'state', 'type', 'createdAt'],
    });

    const recentReviews = await CoachingReview.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Coaching,
          as: 'coaching',
          attributes: ['name'],
        },
      ],
      attributes: ['id', 'overallRating', 'isApproved', 'createdAt'],
    });

    res.json({
      success: true,
      data: {
        institutes: {
          total: totalInstitutes,
          active: activeInstitutes,
          featured: featuredInstitutes,
          verified: verifiedInstitutes,
          premium: premiumInstitutes,
        },
        courses: {
          total: totalCourses,
          active: activeCourses,
          enrollmentOpen: enrollmentOpenCourses,
        },
        reviews: {
          total: totalReviews,
          pending: pendingReviews,
          approved: approvedReviews,
          rejected: rejectedReviews,
        },
        averageRating: (avgRatingResult as any)?.avgRating || 0,
        totalSavedCoaching,
        distribution: {
          byType: institutesByType,
          byCategory: institutesByCategory,
          byState: institutesByState,
          byCity: institutesByCity,
          byCourseMode: institutesByCourseMode,
        },
        recentActivity: {
          institutes: recentInstitutes,
          reviews: recentReviews,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching coaching statistics:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch coaching statistics' });
  }
};

// Get filter options
export const getCoachingFilterOptions = async (req: Request, res: Response) => {
  // Type options
  const types = [
    { value: 'iit_jee', label: 'IIT JEE' },
    { value: 'neet', label: 'NEET' },
    { value: 'upsc', label: 'UPSC' },
    { value: 'cat', label: 'CAT' },
    { value: 'gate', label: 'GATE' },
    { value: 'bank', label: 'Banking' },
    { value: 'ssc', label: 'SSC' },
    { value: 'state_psc', label: 'State PSC' },
    { value: 'clat', label: 'CLAT' },
    { value: 'nda', label: 'NDA' },
    { value: 'ca', label: 'CA' },
    { value: 'cs', label: 'CS' },
    { value: 'gmat', label: 'GMAT' },
    { value: 'gre', label: 'GRE' },
    { value: 'ielts', label: 'IELTS' },
    { value: 'toefl', label: 'TOEFL' },
    { value: 'class_11_12', label: 'Class 11-12' },
    { value: 'class_9_10', label: 'Class 9-10' },
    { value: 'foundation', label: 'Foundation' },
    { value: 'multi_exam', label: 'Multi Exam' },
    { value: 'other', label: 'Other' },
  ];

  // Category options
  const categories = [
    { value: 'engineering', label: 'Engineering' },
    { value: 'medical', label: 'Medical' },
    { value: 'civil_services', label: 'Civil Services' },
    { value: 'management', label: 'Management' },
    { value: 'banking', label: 'Banking' },
    { value: 'law', label: 'Law' },
    { value: 'defence', label: 'Defence' },
    { value: 'commerce', label: 'Commerce' },
    { value: 'abroad_studies', label: 'Abroad Studies' },
    { value: 'school', label: 'School' },
    { value: 'competitive', label: 'Competitive' },
    { value: 'skill_development', label: 'Skill Development' },
    { value: 'other', label: 'Other' },
  ];

  // Course modes
  const courseModes = [
    { value: 'offline', label: 'Offline' },
    { value: 'online', label: 'Online' },
    { value: 'hybrid', label: 'Hybrid' },
  ];

  try {
    ensureCoachingModelsInitialized();
    // Get unique cities, states, and exam types (sort in JS to stay dialect-safe with DISTINCT)
    const [cities, states, examTypes] = await Promise.all([
      Coaching.findAll({
        attributes: [[fn('DISTINCT', col('city')), 'city']],
        where: { isActive: true },
        raw: true,
      }),
      Coaching.findAll({
        attributes: [[fn('DISTINCT', col('state')), 'state']],
        where: { isActive: true },
        raw: true,
      }),
      CoachingCourse.findAll({
        attributes: [[fn('DISTINCT', col('exam_type')), 'examType']],
        raw: true,
      }),
    ]);

    res.json({
      success: true,
      data: {
        cities: cities.map((c: any) => c.city).filter(Boolean).sort(),
        states: states.map((s: any) => s.state).filter(Boolean).sort(),
        examTypes: examTypes.map((e: any) => e.examType).filter(Boolean).sort(),
        types,
        categories,
        courseModes,
      },
    });
  } catch (error) {
    if (isMissingRelationError(error)) {
      return res.json({
        success: true,
        data: {
          cities: [],
          states: [],
          examTypes: [],
          types,
          categories,
          courseModes,
        },
      });
    }
    console.error('Error fetching filter options:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch filter options' });
  }
};
