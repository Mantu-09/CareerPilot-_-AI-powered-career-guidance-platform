import { Request, Response } from 'express';
import StudentEnrollment from '../models/StudentEnrollment.model';
import Class from '../models/Class.model';
import Booking from '../models/Booking.model';
import { Op, fn, col } from 'sequelize';

/**
 * Get all students for a teacher
 */
export const getStudents = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const { status, search, page = 1, limit = 20 } = req.query;

    const whereClause: any = { teacherId };
    
    if (status) {
      whereClause.status = status;
    }
    
    if (search) {
      whereClause[Op.or] = [
        { studentName: { [Op.like]: `%${search}%` } },
        { studentEmail: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (Number(page) - 1) * Number(limit);

    const students = await StudentEnrollment.findAndCountAll({
      where: whereClause,
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']],
      include: [{
        model: Class,
        as: 'class',
        attributes: ['id', 'title', 'subject', 'grade'],
      }],
    });

    res.json({
      success: true,
      data: {
        students: students.rows,
        pagination: {
          total: students.count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(students.count / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get students',
      error: error.message,
    });
  }
};

/**
 * Get single student details
 */
export const getStudentById = async (req: Request, res: Response) => {
  try {
    const { teacherId, studentId } = req.params;

    const student = await StudentEnrollment.findOne({
      where: { id: studentId, teacherId },
      include: [{
        model: Class,
        as: 'class',
      }],
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Get student's booking history
    const bookings = await Booking.findAll({
      where: {
        teacher_id: teacherId,
        user_id: student.studentId,
      },
      order: [['booking_date', 'DESC']],
      limit: 20,
    });

    // Calculate attendance stats
    const totalSessions = bookings.length;
    const attendedSessions = bookings.filter(b => b.status === 'completed').length;
    const missedSessions = bookings.filter(b => b.status === 'no_show').length;

    res.json({
      success: true,
      data: {
        student,
        bookings,
        stats: {
          totalSessions,
          attendedSessions,
          missedSessions,
          attendanceRate: totalSessions > 0 
            ? Math.round((attendedSessions / totalSessions) * 100) 
            : 0,
        },
      },
    });
  } catch (error: any) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get student',
      error: error.message,
    });
  }
};

/**
 * Add a student manually
 */
export const addStudent = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const studentData = req.body;

    // Check if student already enrolled in the same class
    const existingEnrollment = await StudentEnrollment.findOne({
      where: {
        teacherId,
        classId: studentData.classId,
        studentEmail: studentData.studentEmail,
      },
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Student is already enrolled in this class',
      });
    }

    const newStudent = await StudentEnrollment.create({
      ...studentData,
      teacherId,
      enrollmentDate: new Date(),
    });

    // Update class enrollment count
    await Class.increment('currentEnrollment', {
      where: { id: studentData.classId },
    });

    res.status(201).json({
      success: true,
      message: 'Student added successfully',
      data: newStudent,
    });
  } catch (error: any) {
    console.error('Add student error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add student',
      error: error.message,
    });
  }
};

/**
 * Update student details
 */
export const updateStudent = async (req: Request, res: Response) => {
  try {
    const { teacherId, studentId } = req.params;
    const updateData = req.body;

    const student = await StudentEnrollment.findOne({
      where: { id: studentId, teacherId },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    await student.update(updateData);

    res.json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error: any) {
    console.error('Update student error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update student',
      error: error.message,
    });
  }
};

/**
 * Update student status
 */
export const updateStudentStatus = async (req: Request, res: Response) => {
  try {
    const { teacherId, studentId } = req.params;
    const { status, notes } = req.body;

    const student = await StudentEnrollment.findOne({
      where: { id: studentId, teacherId },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const oldStatus = student.status;
    await student.update({ status, notes: notes || student.notes });

    // Update class enrollment count if status changes to/from active
    if (oldStatus === 'active' && status !== 'active') {
      await Class.decrement('currentEnrollment', {
        where: { id: student.classId },
      });
    } else if (oldStatus !== 'active' && status === 'active') {
      await Class.increment('currentEnrollment', {
        where: { id: student.classId },
      });
    }

    res.json({
      success: true,
      message: 'Student status updated successfully',
      data: { status },
    });
  } catch (error: any) {
    console.error('Update student status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update student status',
      error: error.message,
    });
  }
};

/**
 * Record student attendance
 */
export const recordAttendance = async (req: Request, res: Response) => {
  try {
    const { teacherId, studentId } = req.params;
    const { bookingId, attended } = req.body;

    const booking = await Booking.findOne({
      where: { id: bookingId, teacher_id: teacherId },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Update booking status
    await booking.update({
      status: attended ? 'completed' : 'no_show',
    });

    // Update student enrollment stats
    const student = await StudentEnrollment.findOne({
      where: { id: studentId, teacherId },
    });

    if (student) {
      if (attended) {
        await student.increment('sessionsAttended');
        await student.update({ lastAttendanceDate: new Date() });
      } else {
        await student.increment('sessionsMissed');
      }
    }

    res.json({
      success: true,
      message: 'Attendance recorded successfully',
    });
  } catch (error: any) {
    console.error('Record attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record attendance',
      error: error.message,
    });
  }
};

/**
 * Update student progress
 */
export const updateProgress = async (req: Request, res: Response) => {
  try {
    const { teacherId, studentId } = req.params;
    const { progress, notes, performanceRating } = req.body;

    const student = await StudentEnrollment.findOne({
      where: { id: studentId, teacherId },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const updateData: any = {};
    if (progress !== undefined) updateData.currentProgress = progress;
    if (notes !== undefined) updateData.notes = notes;
    if (performanceRating !== undefined) updateData.performanceRating = performanceRating;

    await student.update(updateData);

    res.json({
      success: true,
      message: 'Progress updated successfully',
      data: student,
    });
  } catch (error: any) {
    console.error('Update progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update progress',
      error: error.message,
    });
  }
};

/**
 * Get student statistics
 */
export const getStudentStats = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;

    const totalStudents = await StudentEnrollment.count({ where: { teacherId } });
    const activeStudents = await StudentEnrollment.count({ where: { teacherId, status: 'active' } });
    const pendingStudents = await StudentEnrollment.count({ where: { teacherId, status: 'pending' } });
    const droppedStudents = await StudentEnrollment.count({ where: { teacherId, status: 'dropped' } });

    // Students with pending payments
    const pendingPayments = await StudentEnrollment.count({
      where: { teacherId, paymentStatus: { [Op.in]: ['pending', 'overdue'] } },
    });

    // Average attendance rate
    const attendanceStats = await StudentEnrollment.findAll({
      where: { teacherId, status: 'active' },
      attributes: [
        [fn('AVG', col('sessions_attended')), 'avgAttended'],
        [fn('AVG', col('sessions_missed')), 'avgMissed'],
      ],
      raw: true,
    }) as any;

    const avgAttended = parseFloat(attendanceStats[0]?.avgAttended || 0);
    const avgMissed = parseFloat(attendanceStats[0]?.avgMissed || 0);
    const avgAttendanceRate = avgAttended + avgMissed > 0 
      ? Math.round((avgAttended / (avgAttended + avgMissed)) * 100) 
      : 100;

    res.json({
      success: true,
      data: {
        totalStudents,
        activeStudents,
        pendingStudents,
        droppedStudents,
        pendingPayments,
        avgAttendanceRate,
      },
    });
  } catch (error: any) {
    console.error('Get student stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get student statistics',
      error: error.message,
    });
  }
};
