import { Request, Response } from 'express';
import Class from '../models/Class.model';
import StudentEnrollment from '../models/StudentEnrollment.model';
import { Op } from 'sequelize';

/**
 * Get all classes for a teacher
 */
export const getClasses = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const { status, page = 1, limit = 20 } = req.query;

    const whereClause: any = { teacherId };
    if (status) {
      whereClause.status = status;
    }

    const offset = (Number(page) - 1) * Number(limit);

    const classes = await Class.findAndCountAll({
      where: whereClause,
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']],
      include: [{
        model: StudentEnrollment,
        as: 'enrollments',
        attributes: ['id', 'studentName', 'status'],
      }],
    });

    res.json({
      success: true,
      data: {
        classes: classes.rows,
        pagination: {
          total: classes.count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(classes.count / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    console.error('Get classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get classes',
      error: error.message,
    });
  }
};

/**
 * Get single class details
 */
export const getClassById = async (req: Request, res: Response) => {
  try {
    const { teacherId, classId } = req.params;

    const classData = await Class.findOne({
      where: { id: classId, teacherId },
      include: [{
        model: StudentEnrollment,
        as: 'enrollments',
      }],
    });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    res.json({
      success: true,
      data: classData,
    });
  } catch (error: any) {
    console.error('Get class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get class',
      error: error.message,
    });
  }
};

/**
 * Create a new class
 */
export const createClass = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const classData = req.body;

    // Convert arrays/objects to JSON strings
    if (Array.isArray(classData.syllabus)) {
      classData.syllabus = JSON.stringify(classData.syllabus);
    }
    if (Array.isArray(classData.materials)) {
      classData.materials = JSON.stringify(classData.materials);
    }
    if (Array.isArray(classData.tags)) {
      classData.tags = JSON.stringify(classData.tags);
    }
    if (typeof classData.schedule === 'object') {
      classData.schedule = JSON.stringify(classData.schedule);
    }

    const newClass = await Class.create({
      ...classData,
      teacherId,
    });

    res.status(201).json({
      success: true,
      message: 'Class created successfully',
      data: newClass,
    });
  } catch (error: any) {
    console.error('Create class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create class',
      error: error.message,
    });
  }
};

/**
 * Update a class
 */
export const updateClass = async (req: Request, res: Response) => {
  try {
    const { teacherId, classId } = req.params;
    const updateData = req.body;

    const classToUpdate = await Class.findOne({
      where: { id: classId, teacherId },
    });

    if (!classToUpdate) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    // Convert arrays/objects to JSON strings
    if (Array.isArray(updateData.syllabus)) {
      updateData.syllabus = JSON.stringify(updateData.syllabus);
    }
    if (Array.isArray(updateData.materials)) {
      updateData.materials = JSON.stringify(updateData.materials);
    }
    if (Array.isArray(updateData.tags)) {
      updateData.tags = JSON.stringify(updateData.tags);
    }
    if (typeof updateData.schedule === 'object') {
      updateData.schedule = JSON.stringify(updateData.schedule);
    }

    await classToUpdate.update(updateData);

    res.json({
      success: true,
      message: 'Class updated successfully',
      data: classToUpdate,
    });
  } catch (error: any) {
    console.error('Update class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update class',
      error: error.message,
    });
  }
};

/**
 * Delete a class
 */
export const deleteClass = async (req: Request, res: Response) => {
  try {
    const { teacherId, classId } = req.params;

    const classToDelete = await Class.findOne({
      where: { id: classId, teacherId },
    });

    if (!classToDelete) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    // Check if there are active enrollments
    const activeEnrollments = await StudentEnrollment.count({
      where: { classId, status: 'active' },
    });

    if (activeEnrollments > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete class with active enrollments',
      });
    }

    await classToDelete.destroy();

    res.json({
      success: true,
      message: 'Class deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete class',
      error: error.message,
    });
  }
};

/**
 * Publish/Unpublish a class
 */
export const toggleClassPublish = async (req: Request, res: Response) => {
  try {
    const { teacherId, classId } = req.params;

    const classToUpdate = await Class.findOne({
      where: { id: classId, teacherId },
    });

    if (!classToUpdate) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    const newPublishState = !classToUpdate.isPublished;
    
    // If publishing, also set status to active
    const updates: any = { isPublished: newPublishState };
    if (newPublishState && classToUpdate.status === 'draft') {
      updates.status = 'active';
    }

    await classToUpdate.update(updates);

    res.json({
      success: true,
      message: newPublishState ? 'Class published successfully' : 'Class unpublished',
      data: { isPublished: newPublishState },
    });
  } catch (error: any) {
    console.error('Toggle publish error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle publish status',
      error: error.message,
    });
  }
};

/**
 * Get class statistics
 */
export const getClassStats = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;

    const totalClasses = await Class.count({ where: { teacherId } });
    const activeClasses = await Class.count({ where: { teacherId, status: 'active' } });
    const draftClasses = await Class.count({ where: { teacherId, status: 'draft' } });
    const publishedClasses = await Class.count({ where: { teacherId, isPublished: true } });

    const totalEnrollments = await StudentEnrollment.count({ where: { teacherId } });
    const activeEnrollments = await StudentEnrollment.count({ where: { teacherId, status: 'active' } });

    res.json({
      success: true,
      data: {
        totalClasses,
        activeClasses,
        draftClasses,
        publishedClasses,
        totalEnrollments,
        activeEnrollments,
      },
    });
  } catch (error: any) {
    console.error('Get class stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get class statistics',
      error: error.message,
    });
  }
};
