/**
 * College Controller
 * 
 * Handles all college and university related operations
 */

import { Request, Response } from 'express';
import { Op, WhereOptions } from 'sequelize';
import { College, CollegeCourse, CollegeReview, SavedCollege } from '../models/College.model';
import { User } from '../models';
import { logger } from '../utils/logger';
import { shapePublicCollegeReview } from '../utils/publicPiiSanitizer';

// ========================
// Admin Operations
// ========================

/**
 * Get all colleges (Admin)
 */
export const getAllColleges = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      type, 
      category,
      state,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const where: any = {};
    
    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;
    if (status === 'featured') where.isFeatured = true;
    if (status === 'verified') where.isVerified = true;
    if (type) where.type = type;
    if (category) where.category = category;
    if (state) where.state = state;
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { shortName: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const offset = (Number(page) - 1) * Number(limit);
    
    const { count, rows: colleges } = await College.findAndCountAll({
      where,
      order: [[String(sortBy), String(sortOrder).toUpperCase()]],
      limit: Number(limit),
      offset,
      include: [
        { model: CollegeCourse, as: 'courses', limit: 3 }
      ]
    });

    res.json({
      success: true,
      data: {
        colleges,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching colleges:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch colleges' });
  }
};

/**
 * Get college by ID (Admin)
 */
export const getCollegeById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const college = await College.findByPk(id, {
      include: [
        { model: CollegeCourse, as: 'courses' },
        { model: CollegeReview, as: 'reviews', limit: 10, order: [['createdAt', 'DESC']] }
      ]
    });

    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    res.json({ success: true, data: college });
  } catch (error) {
    logger.error('Error fetching college:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch college' });
  }
};

/**
 * Create new college (Admin)
 */
export const createCollege = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const collegeData = req.body;

    // Generate slug
    const slug = College.generateSlug(collegeData.name);
    
    // Check for duplicate slug
    const existingCollege = await College.findOne({ where: { slug } });
    if (existingCollege) {
      return res.status(400).json({ success: false, message: 'A college with similar name already exists' });
    }

    const college = await College.create({
      ...collegeData,
      slug,
      createdBy: user.userId,
      updatedBy: user.userId
    });

    logger.info(`College created: ${college.name} by ${user.email}`);
    res.status(201).json({ success: true, data: college, message: 'College created successfully' });
  } catch (error) {
    logger.error('Error creating college:', error);
    res.status(500).json({ success: false, message: 'Failed to create college' });
  }
};

/**
 * Update college (Admin)
 */
export const updateCollege = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const updateData = req.body;

    const college = await College.findByPk(id);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    // Update slug if name changed
    if (updateData.name && updateData.name !== college.name) {
      updateData.slug = College.generateSlug(updateData.name);
    }

    await college.update({
      ...updateData,
      updatedBy: user.userId
    });

    logger.info(`College updated: ${college.name} by ${user.email}`);
    res.json({ success: true, data: college, message: 'College updated successfully' });
  } catch (error) {
    logger.error('Error updating college:', error);
    res.status(500).json({ success: false, message: 'Failed to update college' });
  }
};

/**
 * Delete college (Admin)
 */
export const deleteCollege = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const college = await College.findByPk(id);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    await college.destroy();
    
    logger.info(`College deleted: ${college.name} by ${user.email}`);
    res.json({ success: true, message: 'College deleted successfully' });
  } catch (error) {
    logger.error('Error deleting college:', error);
    res.status(500).json({ success: false, message: 'Failed to delete college' });
  }
};

/**
 * Toggle college featured status (Admin)
 */
export const toggleFeatured = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const college = await College.findByPk(id);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    await college.update({ 
      isFeatured: !college.isFeatured,
      updatedBy: user.userId
    });

    res.json({ 
      success: true, 
      data: { isFeatured: college.isFeatured },
      message: `College ${college.isFeatured ? 'featured' : 'unfeatured'} successfully`
    });
  } catch (error) {
    logger.error('Error toggling featured status:', error);
    res.status(500).json({ success: false, message: 'Failed to toggle featured status' });
  }
};

/**
 * Verify college (Admin)
 */
export const verifyCollege = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const college = await College.findByPk(id);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    await college.update({
      isVerified: true,
      verifiedAt: new Date(),
      verifiedBy: user.userId,
      updatedBy: user.userId
    });

    res.json({ success: true, message: 'College verified successfully' });
  } catch (error) {
    logger.error('Error verifying college:', error);
    res.status(500).json({ success: false, message: 'Failed to verify college' });
  }
};

/**
 * Get college statistics (Admin)
 */
export const getCollegeStats = async (req: Request, res: Response) => {
  try {
    const totalColleges = await College.count();
    const activeColleges = await College.count({ where: { isActive: true } });
    const featuredColleges = await College.count({ where: { isFeatured: true } });
    const verifiedColleges = await College.count({ where: { isVerified: true } });
    const totalCourses = await CollegeCourse.count();
    const totalReviews = await CollegeReview.count();
    const pendingReviews = await CollegeReview.count({ where: { isApproved: false } });

    // Stats by type
    const byType = await College.findAll({
      attributes: [
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['type'],
      raw: true
    });

    // Stats by category
    const byCategory = await College.findAll({
      attributes: [
        'category',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['category'],
      raw: true
    });

    // Stats by state
    const byState = await College.findAll({
      attributes: [
        'state',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['state'],
      order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']],
      limit: 10,
      raw: true
    });

    // Top rated colleges
    const topRated = await College.findAll({
      where: { isActive: true, totalReviews: { [Op.gte]: 5 } },
      order: [['overallRating', 'DESC']],
      limit: 5,
      attributes: ['id', 'name', 'shortName', 'overallRating', 'totalReviews', 'logo']
    });

    res.json({
      success: true,
      data: {
        overview: {
          totalColleges,
          activeColleges,
          featuredColleges,
          verifiedColleges,
          totalCourses,
          totalReviews,
          pendingReviews
        },
        byType,
        byCategory,
        byState,
        topRated
      }
    });
  } catch (error) {
    logger.error('Error fetching college stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch statistics' });
  }
};

// Import sequelize for aggregate functions
import sequelize from '../config/database';

// ========================
// Course Management (Admin)
// ========================

/**
 * Add course to college (Admin)
 */
export const addCourse = async (req: Request, res: Response) => {
  try {
    const { collegeId } = req.params;
    const courseData = req.body;

    const college = await College.findByPk(collegeId);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    const course = await CollegeCourse.create({
      ...courseData,
      collegeId
    });

    // Update college course count
    const courseCount = await CollegeCourse.count({ where: { collegeId } });
    await college.update({ numberOfCourses: courseCount });

    res.status(201).json({ success: true, data: course, message: 'Course added successfully' });
  } catch (error) {
    logger.error('Error adding course:', error);
    res.status(500).json({ success: false, message: 'Failed to add course' });
  }
};

/**
 * Update course (Admin)
 */
export const updateCourse = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;
    const updateData = req.body;

    const course = await CollegeCourse.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    await course.update(updateData);
    res.json({ success: true, data: course, message: 'Course updated successfully' });
  } catch (error) {
    logger.error('Error updating course:', error);
    res.status(500).json({ success: false, message: 'Failed to update course' });
  }
};

/**
 * Delete course (Admin)
 */
export const deleteCourse = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;

    const course = await CollegeCourse.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const collegeId = course.collegeId;
    await course.destroy();

    // Update college course count
    const college = await College.findByPk(collegeId);
    if (college) {
      const courseCount = await CollegeCourse.count({ where: { collegeId } });
      await college.update({ numberOfCourses: courseCount });
    }

    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    logger.error('Error deleting course:', error);
    res.status(500).json({ success: false, message: 'Failed to delete course' });
  }
};

/**
 * Get courses for college (Admin)
 */
export const getCollegeCourses = async (req: Request, res: Response) => {
  try {
    const { collegeId } = req.params;

    const courses = await CollegeCourse.findAll({
      where: { collegeId },
      order: [['name', 'ASC']]
    });

    res.json({ success: true, data: courses });
  } catch (error) {
    logger.error('Error fetching courses:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch courses' });
  }
};

// ========================
// Review Management (Admin)
// ========================

/**
 * Get all reviews (Admin)
 */
export const getAllReviews = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20, status, collegeId } = req.query;
    
    const where: any = {};
    if (status === 'pending') where.isApproved = false;
    if (status === 'approved') where.isApproved = true;
    if (collegeId) where.collegeId = collegeId;

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: reviews } = await CollegeReview.findAndCountAll({
      where,
      include: [
        { model: College, as: 'college', attributes: ['id', 'name', 'shortName', 'logo'] }
      ],
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset
    });

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching reviews:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch reviews' });
  }
};

/**
 * Approve/Reject review (Admin)
 */
export const updateReviewStatus = async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { action } = req.body; // 'approve' or 'reject'
    const user = (req as any).user;

    const review = await CollegeReview.findByPk(reviewId);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (action === 'approve') {
      await review.update({
        isApproved: true,
        approvedAt: new Date(),
        approvedBy: user.userId
      });

      // Update college rating
      await updateCollegeRating(review.collegeId);
    } else if (action === 'reject') {
      await review.destroy();
    }

    res.json({ success: true, message: `Review ${action}d successfully` });
  } catch (error) {
    logger.error('Error updating review status:', error);
    res.status(500).json({ success: false, message: 'Failed to update review status' });
  }
};

// Helper function to update college rating
async function updateCollegeRating(collegeId: string) {
  const reviews = await CollegeReview.findAll({
    where: { collegeId, isApproved: true }
  });

  if (reviews.length === 0) return;

  const avgRating = reviews.reduce((sum, r) => sum + Number(r.overallRating), 0) / reviews.length;
  
  await College.update(
    { overallRating: Math.round(avgRating * 100) / 100, totalReviews: reviews.length },
    { where: { id: collegeId } }
  );
}

// ========================
// Public Operations
// ========================

/**
 * Get active colleges (Public)
 */
export const getActiveColleges = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      type,
      category,
      state,
      city,
      entranceExam,
      minRating,
      maxFees,
      sortBy = 'nirfRanking',
      sortOrder = 'asc'
    } = req.query;

    const where: any = { isActive: true };

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { shortName: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } },
        { state: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (type) where.type = type;
    if (category) where.category = category;
    if (state) where.state = state;
    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (minRating) where.overallRating = { [Op.gte]: Number(minRating) };
    if (maxFees) where.averageFees = { [Op.lte]: Number(maxFees) };
    
    if (entranceExam) {
      where.entranceExams = { [Op.contains]: [entranceExam] };
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: colleges } = await College.findAndCountAll({
      where,
      attributes: [
        'id', 'name', 'shortName', 'slug', 'type', 'category', 'city', 'state', 'country',
        'logo', 'coverImage', 'nirfRanking', 'nirfYear', 'overallRating', 'totalReviews',
        'averageFees', 'feesRange', 'placementPercentage', 'averagePackage', 'highestPackage',
        'hostelAvailable', 'isFeatured', 'isVerified', 'establishedYear', 'totalStudents'
      ],
      order: [[String(sortBy), String(sortOrder).toUpperCase()]],
      limit: Number(limit),
      offset
    });

    res.json({
      success: true,
      data: {
        colleges,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching colleges:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch colleges' });
  }
};

/**
 * Get college details (Public)
 */
export const getCollegeDetails = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const college = await College.findOne({
      where: { id, isActive: true },
      include: [
        { model: CollegeCourse, as: 'courses', where: { isActive: true }, required: false },
        { 
          model: CollegeReview, 
          as: 'reviews', 
          where: { isApproved: true }, 
          required: false,
          limit: 10,
          order: [['createdAt', 'DESC']]
        }
      ]
    });

    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    const viewer = (req as any).user;
    const collegeJson = typeof college.toJSON === 'function' ? (college.toJSON() as any) : { ...college };
    if (Array.isArray(collegeJson.reviews)) {
      collegeJson.reviews = collegeJson.reviews.map((rev: any) =>
        shapePublicCollegeReview(rev, viewer)
      );
    }

    res.json({ success: true, data: collegeJson });
  } catch (error) {
    logger.error('Error fetching college details:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch college details' });
  }
};

/**
 * Get featured colleges (Public)
 */
export const getFeaturedColleges = async (req: Request, res: Response) => {
  try {
    const colleges = await College.findAll({
      where: { isActive: true, isFeatured: true },
      attributes: [
        'id', 'name', 'shortName', 'slug', 'type', 'category', 'city', 'state',
        'logo', 'coverImage', 'nirfRanking', 'overallRating', 'totalReviews',
        'averageFees', 'placementPercentage', 'averagePackage', 'isVerified'
      ],
      limit: 12,
      order: [['nirfRanking', 'ASC']]
    });

    res.json({ success: true, data: colleges });
  } catch (error) {
    logger.error('Error fetching featured colleges:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch featured colleges' });
  }
};

/**
 * Get top colleges by category (Public)
 */
export const getTopColleges = async (req: Request, res: Response) => {
  try {
    const { category, limit = 10 } = req.query;

    const where: any = { isActive: true };
    if (category) where.category = category;

    const colleges = await College.findAll({
      where,
      attributes: [
        'id', 'name', 'shortName', 'slug', 'type', 'category', 'city', 'state',
        'logo', 'nirfRanking', 'overallRating', 'averagePackage', 'isVerified'
      ],
      order: [
        ['nirfRanking', 'ASC'],
        ['overallRating', 'DESC']
      ],
      limit: Number(limit)
    });

    res.json({ success: true, data: colleges });
  } catch (error) {
    logger.error('Error fetching top colleges:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch top colleges' });
  }
};

/**
 * Get filter options (Public)
 */
export const getFilterOptions = async (req: Request, res: Response) => {
  try {
    const states = await College.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('state')), 'state']],
      where: { isActive: true },
      order: [['state', 'ASC']],
      raw: true
    });

    const cities = await College.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('city')), 'city']],
      where: { isActive: true },
      order: [['city', 'ASC']],
      raw: true
    });

    res.json({
      success: true,
      data: {
        types: ['university', 'college', 'iit', 'iim', 'nit', 'iiit', 'medical', 'law', 'arts', 'deemed', 'autonomous', 'private'],
        categories: ['engineering', 'medical', 'management', 'law', 'arts', 'science', 'commerce', 'pharmacy', 'architecture', 'design', 'hospitality', 'agriculture', 'education', 'other'],
        states: states.map((s: any) => s.state).filter(Boolean),
        cities: cities.map((c: any) => c.city).filter(Boolean),
        entranceExams: ['JEE Main', 'JEE Advanced', 'NEET', 'CAT', 'MAT', 'XAT', 'GATE', 'CLAT', 'NATA', 'CMAT', 'State CET']
      }
    });
  } catch (error) {
    logger.error('Error fetching filter options:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch filter options' });
  }
};

// ========================
// User Operations
// ========================

/**
 * Save college to wishlist (Authenticated)
 */
export const saveCollege = async (req: Request, res: Response) => {
  try {
    const { collegeId } = req.params;
    const user = (req as any).user;
    const { notes, priority } = req.body;

    const college = await College.findByPk(collegeId);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    const [savedCollege, created] = await SavedCollege.findOrCreate({
      where: { userId: user.userId, collegeId },
      defaults: { userId: user.userId, collegeId, notes, priority }
    });

    if (!created) {
      await savedCollege.update({ notes, priority });
    }

    res.json({ 
      success: true, 
      data: savedCollege,
      message: created ? 'College saved to wishlist' : 'Wishlist updated'
    });
  } catch (error) {
    logger.error('Error saving college:', error);
    res.status(500).json({ success: false, message: 'Failed to save college' });
  }
};

/**
 * Remove college from wishlist (Authenticated)
 */
export const unsaveCollege = async (req: Request, res: Response) => {
  try {
    const { collegeId } = req.params;
    const user = (req as any).user;

    const deleted = await SavedCollege.destroy({
      where: { userId: user.userId, collegeId }
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'College not in wishlist' });
    }

    res.json({ success: true, message: 'College removed from wishlist' });
  } catch (error) {
    logger.error('Error removing college:', error);
    res.status(500).json({ success: false, message: 'Failed to remove college' });
  }
};

/**
 * Get saved colleges (Authenticated)
 */
export const getSavedColleges = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;

    const savedColleges = await SavedCollege.findAll({
      where: { userId: user.userId },
      include: [
        {
          model: College,
          as: 'college',
          attributes: [
            'id', 'name', 'shortName', 'slug', 'type', 'category', 'city', 'state',
            'logo', 'nirfRanking', 'overallRating', 'averageFees', 'averagePackage'
          ]
        }
      ],
      order: [['priority', 'ASC'], ['createdAt', 'DESC']]
    });

    res.json({ success: true, data: savedColleges });
  } catch (error) {
    logger.error('Error fetching saved colleges:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch saved colleges' });
  }
};

/**
 * Submit review (Authenticated)
 */
export const submitReview = async (req: Request, res: Response) => {
  try {
    const { collegeId } = req.params;
    const user = (req as any).user;
    const reviewData = req.body;

    const college = await College.findByPk(collegeId);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    // Check for existing review
    const existingReview = await CollegeReview.findOne({
      where: { collegeId, userId: user.userId }
    });

    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this college' });
    }

    const review = await CollegeReview.create({
      ...reviewData,
      collegeId,
      userId: user.userId,
      isApproved: false // Requires admin approval
    });

    res.status(201).json({ 
      success: true, 
      data: review,
      message: 'Review submitted successfully. It will be visible after approval.'
    });
  } catch (error) {
    logger.error('Error submitting review:', error);
    res.status(500).json({ success: false, message: 'Failed to submit review' });
  }
};

/**
 * Compare colleges (Public)
 */
export const compareColleges = async (req: Request, res: Response) => {
  try {
    const { ids } = req.query; // comma-separated IDs
    
    if (!ids) {
      return res.status(400).json({ success: false, message: 'Please provide college IDs to compare' });
    }

    const collegeIds = String(ids).split(',').slice(0, 4); // Max 4 colleges

    const colleges = await College.findAll({
      where: { id: { [Op.in]: collegeIds }, isActive: true },
      include: [
        { model: CollegeCourse, as: 'courses', where: { isActive: true }, required: false }
      ]
    });

    if (colleges.length < 2) {
      return res.status(400).json({ success: false, message: 'Please select at least 2 valid colleges to compare' });
    }

    res.json({ success: true, data: colleges });
  } catch (error) {
    logger.error('Error comparing colleges:', error);
    res.status(500).json({ success: false, message: 'Failed to compare colleges' });
  }
};
