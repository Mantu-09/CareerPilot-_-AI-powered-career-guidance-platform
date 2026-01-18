import { Request, Response } from 'express';
import Teacher from '../models/Teacher.model';
import TeacherProfile from '../models/TeacherProfile.model';
import Class from '../models/Class.model';
import StudentEnrollment from '../models/StudentEnrollment.model';
import Booking from '../models/Booking.model';
import { Op, fn, col, literal } from 'sequelize';

/**
 * Get teacher portal dashboard data
 */
export const getDashboard = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId || (req as any).teacher?.id;

    if (!teacherId) {
      return res.status(400).json({
        success: false,
        message: 'Teacher ID is required',
      });
    }

    // Get teacher profile
    const teacherProfile = await TeacherProfile.findOne({
      where: { teacherId },
    });

    // Get today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get this week's date range
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    // Get this month's date range
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // Today's sessions
    const todaySessions = await Booking.count({
      where: {
        teacher_id: teacherId,
        booking_date: today,
        status: { [Op.in]: ['confirmed', 'pending'] },
      },
    });

    // Upcoming sessions (next 7 days)
    const upcomingSessions = await Booking.findAll({
      where: {
        teacher_id: teacherId,
        booking_date: { [Op.between]: [today, weekEnd] },
        status: { [Op.in]: ['confirmed', 'pending'] },
      },
      order: [['booking_date', 'ASC'], ['start_time', 'ASC']],
      limit: 10,
    });

    // Active students count
    const activeStudents = await StudentEnrollment.count({
      where: {
        teacherId,
        status: 'active',
      },
    });

    // Total classes
    const totalClasses = await Class.count({
      where: {
        teacherId,
        status: { [Op.in]: ['active', 'draft'] },
      },
    });

    // Pending bookings count
    const pendingBookings = await Booking.count({
      where: {
        teacher_id: teacherId,
        status: 'pending',
      },
    });

    // This month's earnings (completed sessions)
    const monthEarnings = await Booking.sum('amount', {
      where: {
        teacher_id: teacherId,
        status: 'completed',
        booking_date: { [Op.between]: [monthStart, monthEnd] },
        payment_status: 'paid',
      },
    }) || 0;

    // This week's completed sessions
    const weekCompletedSessions = await Booking.count({
      where: {
        teacher_id: teacherId,
        status: 'completed',
        booking_date: { [Op.between]: [weekStart, weekEnd] },
      },
    });

    // Recent reviews
    const teacher = await Teacher.findByPk(teacherId);

    // Get recent activity (last 10 bookings/changes)
    const recentActivity = await Booking.findAll({
      where: { teacher_id: teacherId },
      order: [['updated_at', 'DESC']],
      limit: 5,
    });

    // Weekly schedule overview
    const weeklySchedule = await Booking.findAll({
      where: {
        teacher_id: teacherId,
        booking_date: { [Op.between]: [weekStart, weekEnd] },
        status: { [Op.in]: ['confirmed', 'pending', 'completed'] },
      },
      order: [['booking_date', 'ASC'], ['start_time', 'ASC']],
    });

    res.json({
      success: true,
      data: {
        overview: {
          todaySessions,
          upcomingSessionsCount: upcomingSessions.length,
          activeStudents,
          totalClasses,
          pendingBookings,
          monthEarnings,
          weekCompletedSessions,
          rating: teacher?.rating || 0,
          totalReviews: teacher?.total_reviews || 0,
        },
        profile: {
          verificationStatus: teacherProfile?.verificationStatus || 'pending',
          profileCompletionPercentage: teacherProfile?.profileCompletionPercentage || 0,
          totalEarnings: teacherProfile?.totalEarnings || 0,
          badges: teacherProfile ? JSON.parse(teacherProfile.badges) : [],
        },
        upcomingSessions,
        weeklySchedule,
        recentActivity,
      },
    });
  } catch (error: any) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data',
      error: error.message,
    });
  }
};

/**
 * Get teacher analytics
 */
export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const { period = 'month' } = req.query;

    // Calculate date range based on period
    const today = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 1);
        break;
      case 'quarter':
        startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 3);
        break;
      case 'year':
        startDate = new Date(today);
        startDate.setFullYear(today.getFullYear() - 1);
        break;
      default:
        startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 1);
    }

    // Sessions completed
    const sessionsCompleted = await Booking.count({
      where: {
        teacher_id: teacherId,
        status: 'completed',
        booking_date: { [Op.between]: [startDate, today] },
      },
    });

    // Sessions cancelled
    const sessionsCancelled = await Booking.count({
      where: {
        teacher_id: teacherId,
        status: 'cancelled',
        booking_date: { [Op.between]: [startDate, today] },
      },
    });

    // Total revenue
    const totalRevenue = await Booking.sum('amount', {
      where: {
        teacher_id: teacherId,
        status: 'completed',
        payment_status: 'paid',
        booking_date: { [Op.between]: [startDate, today] },
      },
    }) || 0;

    // New students
    const newStudents = await StudentEnrollment.count({
      where: {
        teacherId,
        enrollmentDate: { [Op.between]: [startDate, today] },
      },
    });

    // Hours taught
    const hoursTaught = await Booking.sum('duration_minutes', {
      where: {
        teacher_id: teacherId,
        status: 'completed',
        booking_date: { [Op.between]: [startDate, today] },
      },
    });

    // Demo conversions
    const demoBookings = await Booking.count({
      where: {
        teacher_id: teacherId,
        booking_date: { [Op.between]: [startDate, today] },
      },
    });

    // Get earnings by day for chart
    const earningsByDay = await Booking.findAll({
      attributes: [
        [fn('DATE', col('booking_date')), 'date'],
        [fn('SUM', col('amount')), 'amount'],
      ],
      where: {
        teacher_id: teacherId,
        status: 'completed',
        payment_status: 'paid',
        booking_date: { [Op.between]: [startDate, today] },
      },
      group: [fn('DATE', col('booking_date'))],
      order: [[fn('DATE', col('booking_date')), 'ASC']],
      raw: true,
    });

    // Sessions by subject
    const sessionsBySubject = await Booking.findAll({
      attributes: [
        'notes', // Using notes as subject placeholder
        [fn('COUNT', col('id')), 'count'],
      ],
      where: {
        teacher_id: teacherId,
        status: 'completed',
        booking_date: { [Op.between]: [startDate, today] },
      },
      group: ['notes'],
      raw: true,
    });

    res.json({
      success: true,
      data: {
        summary: {
          sessionsCompleted,
          sessionsCancelled,
          completionRate: sessionsCompleted > 0 
            ? Math.round((sessionsCompleted / (sessionsCompleted + sessionsCancelled)) * 100) 
            : 100,
          totalRevenue,
          newStudents,
          hoursTaught: Math.round((hoursTaught || 0) / 60),
          averageSessionRating: 4.5, // Placeholder
        },
        charts: {
          earningsByDay,
          sessionsBySubject,
        },
        period,
      },
    });
  } catch (error: any) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get analytics',
      error: error.message,
    });
  }
};

/**
 * Get teacher earnings
 */
export const getEarnings = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const { month, year } = req.query;

    const targetYear = year ? parseInt(year as string) : new Date().getFullYear();
    const targetMonth = month ? parseInt(month as string) - 1 : new Date().getMonth();

    const monthStart = new Date(targetYear, targetMonth, 1);
    const monthEnd = new Date(targetYear, targetMonth + 1, 0);

    // Current month earnings
    const currentMonthEarnings = await Booking.sum('amount', {
      where: {
        teacher_id: teacherId,
        status: 'completed',
        payment_status: 'paid',
        booking_date: { [Op.between]: [monthStart, monthEnd] },
      },
    }) || 0;

    // Previous month earnings
    const prevMonthStart = new Date(targetYear, targetMonth - 1, 1);
    const prevMonthEnd = new Date(targetYear, targetMonth, 0);
    const previousMonthEarnings = await Booking.sum('amount', {
      where: {
        teacher_id: teacherId,
        status: 'completed',
        payment_status: 'paid',
        booking_date: { [Op.between]: [prevMonthStart, prevMonthEnd] },
      },
    }) || 0;

    // Total earnings (all time)
    const totalEarnings = await Booking.sum('amount', {
      where: {
        teacher_id: teacherId,
        status: 'completed',
        payment_status: 'paid',
      },
    }) || 0;

    // Pending payouts
    const pendingPayouts = await Booking.sum('amount', {
      where: {
        teacher_id: teacherId,
        status: 'completed',
        payment_status: 'pending',
      },
    }) || 0;

    // Earnings breakdown by day
    const earningsBreakdown = await Booking.findAll({
      attributes: [
        [fn('DATE', col('booking_date')), 'date'],
        [fn('SUM', col('amount')), 'amount'],
        [fn('COUNT', col('id')), 'sessions'],
      ],
      where: {
        teacher_id: teacherId,
        status: 'completed',
        payment_status: 'paid',
        booking_date: { [Op.between]: [monthStart, monthEnd] },
      },
      group: [fn('DATE', col('booking_date'))],
      order: [[fn('DATE', col('booking_date')), 'DESC']],
      raw: true,
    });

    // Monthly totals for the year
    const monthlyTotals = [];
    for (let m = 0; m < 12; m++) {
      const mStart = new Date(targetYear, m, 1);
      const mEnd = new Date(targetYear, m + 1, 0);
      const total = await Booking.sum('amount', {
        where: {
          teacher_id: teacherId,
          status: 'completed',
          payment_status: 'paid',
          booking_date: { [Op.between]: [mStart, mEnd] },
        },
      }) || 0;
      monthlyTotals.push({
        month: m + 1,
        monthName: mStart.toLocaleString('default', { month: 'short' }),
        earnings: total,
      });
    }

    res.json({
      success: true,
      data: {
        summary: {
          currentMonthEarnings,
          previousMonthEarnings,
          monthOverMonthGrowth: previousMonthEarnings > 0 
            ? Math.round(((currentMonthEarnings - previousMonthEarnings) / previousMonthEarnings) * 100)
            : 100,
          totalEarnings,
          pendingPayouts,
        },
        earningsBreakdown,
        monthlyTotals,
        month: targetMonth + 1,
        year: targetYear,
      },
    });
  } catch (error: any) {
    console.error('Get earnings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get earnings',
      error: error.message,
    });
  }
};

/**
 * Get teacher's schedule/availability
 */
export const getSchedule = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const { startDate, endDate } = req.query;

    // Default to current week if not specified
    const start = startDate 
      ? new Date(startDate as string) 
      : new Date(new Date().setDate(new Date().getDate() - new Date().getDay()));
    const end = endDate 
      ? new Date(endDate as string) 
      : new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Get all bookings in the date range
    const bookings = await Booking.findAll({
      where: {
        teacher_id: teacherId,
        booking_date: { [Op.between]: [start, end] },
        status: { [Op.notIn]: ['cancelled'] },
      },
      order: [['booking_date', 'ASC'], ['start_time', 'ASC']],
    });

    // Get teacher's availability settings
    const teacher = await Teacher.findByPk(teacherId);
    const availability = teacher ? JSON.parse(teacher.availability) : {};

    res.json({
      success: true,
      data: {
        bookings,
        availability,
        dateRange: { start, end },
      },
    });
  } catch (error: any) {
    console.error('Get schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get schedule',
      error: error.message,
    });
  }
};

/**
 * Update teacher availability
 */
export const updateAvailability = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const { availability } = req.body;

    const teacher = await Teacher.findByPk(teacherId);
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    await teacher.update({
      availability: JSON.stringify(availability),
    });

    res.json({
      success: true,
      message: 'Availability updated successfully',
      data: { availability },
    });
  } catch (error: any) {
    console.error('Update availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update availability',
      error: error.message,
    });
  }
};
