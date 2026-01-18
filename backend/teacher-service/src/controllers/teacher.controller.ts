import { Request, Response } from 'express';
import Teacher from '../models/Teacher.model';
import { Op } from 'sequelize';

/**
 * Search teachers by location, subject, grade, etc.
 */
export const searchTeachers = async (req: Request, res: Response) => {
  try {
    const {
      city,
      state,
      subject,
      grade,
      teaching_mode,
      min_rating,
      max_fee,
      type = 'teacher', // Default to teacher
      page = 1,
      limit = 20,
    } = req.query;

    const whereClause: any = {
      verified: true,
      type: type,
    };

    // Location filters
    if (city) {
      whereClause.city = { [Op.like]: `%${city}%` };
    }
    if (state) {
      whereClause.state = { [Op.like]: `%${state}%` };
    }

    // Teaching mode filter
    if (teaching_mode && teaching_mode !== 'all') {
      whereClause.teaching_mode = { [Op.in]: [teaching_mode, 'both'] };
    }

    // Rating filter
    if (min_rating) {
      whereClause.rating = { [Op.gte]: Number(min_rating) };
    }

    // Fee filter
    if (max_fee) {
      whereClause.fee_range_max = { [Op.lte]: Number(max_fee) };
    }

    const offset = (Number(page) - 1) * Number(limit);

    let teachers = await Teacher.findAndCountAll({
      where: whereClause,
      limit: Number(limit),
      offset,
      order: [
        ['rating', 'DESC'],
        ['total_reviews', 'DESC'],
      ],
    });

    // Filter by subject and grade (stored as JSON)
    if (subject || grade) {
      teachers.rows = teachers.rows.filter((teacher) => {
        let matches = true;

        if (subject) {
          const subjects = JSON.parse(teacher.subjects);
          matches = matches && subjects.some((s: string) => 
            s.toLowerCase().includes(String(subject).toLowerCase())
          );
        }

        if (grade) {
          const grades = JSON.parse(teacher.grades);
          matches = matches && grades.includes(String(grade));
        }

        return matches;
      });
      teachers.count = teachers.rows.length;
    }

    res.json({
      success: true,
      data: {
        teachers: teachers.rows,
        pagination: {
          total: teachers.count,
          page: Number(page),
          limit: Number(limit),
          total_pages: Math.ceil(teachers.count / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    console.error('Search teachers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search teachers',
      error: error.message,
    });
  }
};

/**
 * Get teacher by ID
 */
export const getTeacherById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const teacher = await Teacher.findByPk(id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    res.json({
      success: true,
      data: teacher,
    });
  } catch (error: any) {
    console.error('Get teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get teacher',
      error: error.message,
    });
  }
};

/**
 * Create teacher profile (for teachers to register)
 */
export const createTeacher = async (req: Request, res: Response) => {
  try {
    const teacherData = req.body;

    // Convert arrays to JSON strings
    if (Array.isArray(teacherData.subjects)) {
      teacherData.subjects = JSON.stringify(teacherData.subjects);
    }
    if (Array.isArray(teacherData.grades)) {
      teacherData.grades = JSON.stringify(teacherData.grades);
    }
    if (typeof teacherData.availability === 'object') {
      teacherData.availability = JSON.stringify(teacherData.availability);
    }

    const teacher = await Teacher.create(teacherData);

    res.status(201).json({
      success: true,
      message: 'Teacher profile created successfully',
      data: teacher,
    });
  } catch (error: any) {
    console.error('Create teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create teacher profile',
      error: error.message,
    });
  }
};

/**
 * Get cities with teachers (for autocomplete)
 */
export const getCities = async (req: Request, res: Response) => {
  try {
    const teachers = await Teacher.findAll({
      attributes: ['city', 'state'],
      where: { verified: true },
      group: ['city', 'state'],
    });

    const cities = teachers.map((t) => ({
      city: t.city,
      state: t.state,
    }));

    res.json({
      success: true,
      data: cities,
    });
  } catch (error: any) {
    console.error('Get cities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get cities',
      error: error.message,
    });
  }
};
