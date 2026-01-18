import { Request, Response } from 'express';
import Booking from '../models/Booking.model';
import Teacher from '../models/Teacher.model';
import { Op } from 'sequelize';

/**
 * Get all bookings for a teacher
 */
export const getBookings = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const { status, startDate, endDate, page = 1, limit = 20 } = req.query;

    const whereClause: any = { teacher_id: teacherId };

    if (status) {
      whereClause.status = status;
    }

    if (startDate && endDate) {
      whereClause.booking_date = {
        [Op.between]: [new Date(startDate as string), new Date(endDate as string)],
      };
    } else if (startDate) {
      whereClause.booking_date = { [Op.gte]: new Date(startDate as string) };
    } else if (endDate) {
      whereClause.booking_date = { [Op.lte]: new Date(endDate as string) };
    }

    const offset = (Number(page) - 1) * Number(limit);

    const bookings = await Booking.findAndCountAll({
      where: whereClause,
      limit: Number(limit),
      offset,
      order: [['booking_date', 'DESC'], ['start_time', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        bookings: bookings.rows,
        pagination: {
          total: bookings.count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(bookings.count / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get bookings',
      error: error.message,
    });
  }
};

/**
 * Get pending booking requests
 */
export const getPendingBookings = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;

    const pendingBookings = await Booking.findAll({
      where: {
        teacher_id: teacherId,
        status: 'pending',
      },
      order: [['booking_date', 'ASC'], ['start_time', 'ASC']],
    });

    res.json({
      success: true,
      data: pendingBookings,
    });
  } catch (error: any) {
    console.error('Get pending bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get pending bookings',
      error: error.message,
    });
  }
};

/**
 * Get today's sessions
 */
export const getTodaySessions = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sessions = await Booking.findAll({
      where: {
        teacher_id: teacherId,
        booking_date: today,
        status: { [Op.in]: ['confirmed', 'pending', 'ongoing'] },
      },
      order: [['start_time', 'ASC']],
    });

    res.json({
      success: true,
      data: sessions,
    });
  } catch (error: any) {
    console.error('Get today sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get today\'s sessions',
      error: error.message,
    });
  }
};

/**
 * Get booking by ID
 */
export const getBookingById = async (req: Request, res: Response) => {
  try {
    const { teacherId, bookingId } = req.params;

    const booking = await Booking.findOne({
      where: { id: bookingId, teacher_id: teacherId },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (error: any) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get booking',
      error: error.message,
    });
  }
};

/**
 * Accept a booking request
 */
export const acceptBooking = async (req: Request, res: Response) => {
  try {
    const { teacherId, bookingId } = req.params;
    const { meetingLink } = req.body;

    const booking = await Booking.findOne({
      where: { id: bookingId, teacher_id: teacherId, status: 'pending' },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or already processed',
      });
    }

    const updateData: any = { status: 'confirmed' };
    if (meetingLink) {
      updateData.meeting_link = meetingLink;
    }

    await booking.update(updateData);

    res.json({
      success: true,
      message: 'Booking accepted successfully',
      data: booking,
    });
  } catch (error: any) {
    console.error('Accept booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept booking',
      error: error.message,
    });
  }
};

/**
 * Reject a booking request
 */
export const rejectBooking = async (req: Request, res: Response) => {
  try {
    const { teacherId, bookingId } = req.params;
    const { reason } = req.body;

    const booking = await Booking.findOne({
      where: { id: bookingId, teacher_id: teacherId, status: 'pending' },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or already processed',
      });
    }

    await booking.update({
      status: 'cancelled',
      cancellation_reason: reason || 'Rejected by teacher',
    });

    res.json({
      success: true,
      message: 'Booking rejected',
      data: booking,
    });
  } catch (error: any) {
    console.error('Reject booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject booking',
      error: error.message,
    });
  }
};

/**
 * Cancel a booking
 */
export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { teacherId, bookingId } = req.params;
    const { reason } = req.body;

    const booking = await Booking.findOne({
      where: { 
        id: bookingId, 
        teacher_id: teacherId,
        status: { [Op.in]: ['pending', 'confirmed'] },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be cancelled',
      });
    }

    await booking.update({
      status: 'cancelled',
      cancellation_reason: reason || 'Cancelled by teacher',
    });

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking,
    });
  } catch (error: any) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
      error: error.message,
    });
  }
};

/**
 * Complete a session
 */
export const completeSession = async (req: Request, res: Response) => {
  try {
    const { teacherId, bookingId } = req.params;
    const { notes, attendance = 'present' } = req.body;

    const booking = await Booking.findOne({
      where: { 
        id: bookingId, 
        teacher_id: teacherId,
        status: { [Op.in]: ['confirmed', 'ongoing'] },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be completed',
      });
    }

    const updateData: any = {
      status: attendance === 'present' ? 'completed' : 'no_show',
    };

    if (notes) {
      updateData.notes = notes;
    }

    await booking.update(updateData);

    res.json({
      success: true,
      message: 'Session completed successfully',
      data: booking,
    });
  } catch (error: any) {
    console.error('Complete session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete session',
      error: error.message,
    });
  }
};

/**
 * Update booking notes
 */
export const updateBookingNotes = async (req: Request, res: Response) => {
  try {
    const { teacherId, bookingId } = req.params;
    const { notes } = req.body;

    const booking = await Booking.findOne({
      where: { id: bookingId, teacher_id: teacherId },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    await booking.update({ notes });

    res.json({
      success: true,
      message: 'Notes updated successfully',
      data: booking,
    });
  } catch (error: any) {
    console.error('Update notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notes',
      error: error.message,
    });
  }
};

/**
 * Reschedule a booking
 */
export const rescheduleBooking = async (req: Request, res: Response) => {
  try {
    const { teacherId, bookingId } = req.params;
    const { newDate, newStartTime, newEndTime, reason } = req.body;

    const booking = await Booking.findOne({
      where: { 
        id: bookingId, 
        teacher_id: teacherId,
        status: { [Op.in]: ['pending', 'confirmed'] },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be rescheduled',
      });
    }

    // Check if the new slot is available
    const conflictingBooking = await Booking.findOne({
      where: {
        teacher_id: teacherId,
        id: { [Op.ne]: bookingId },
        booking_date: new Date(newDate),
        status: { [Op.in]: ['pending', 'confirmed'] },
        [Op.or]: [
          {
            start_time: { [Op.lt]: newEndTime },
            end_time: { [Op.gt]: newStartTime },
          },
        ],
      },
    });

    if (conflictingBooking) {
      return res.status(400).json({
        success: false,
        message: 'The requested time slot is not available',
      });
    }

    await booking.update({
      booking_date: new Date(newDate),
      start_time: newStartTime,
      end_time: newEndTime,
      notes: reason ? `Rescheduled: ${reason}` : booking.notes,
    });

    res.json({
      success: true,
      message: 'Booking rescheduled successfully',
      data: booking,
    });
  } catch (error: any) {
    console.error('Reschedule booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reschedule booking',
      error: error.message,
    });
  }
};

/**
 * Get booking statistics
 */
export const getBookingStats = async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.teacherId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Today's stats
    const todayTotal = await Booking.count({
      where: { teacher_id: teacherId, booking_date: today },
    });

    const todayCompleted = await Booking.count({
      where: { teacher_id: teacherId, booking_date: today, status: 'completed' },
    });

    const todayPending = await Booking.count({
      where: { teacher_id: teacherId, booking_date: today, status: 'pending' },
    });

    // This month's stats
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const monthTotal = await Booking.count({
      where: {
        teacher_id: teacherId,
        booking_date: { [Op.between]: [monthStart, monthEnd] },
      },
    });

    const monthCompleted = await Booking.count({
      where: {
        teacher_id: teacherId,
        booking_date: { [Op.between]: [monthStart, monthEnd] },
        status: 'completed',
      },
    });

    const monthCancelled = await Booking.count({
      where: {
        teacher_id: teacherId,
        booking_date: { [Op.between]: [monthStart, monthEnd] },
        status: 'cancelled',
      },
    });

    // Pending requests (all time)
    const pendingRequests = await Booking.count({
      where: { teacher_id: teacherId, status: 'pending' },
    });

    res.json({
      success: true,
      data: {
        today: {
          total: todayTotal,
          completed: todayCompleted,
          pending: todayPending,
        },
        month: {
          total: monthTotal,
          completed: monthCompleted,
          cancelled: monthCancelled,
          completionRate: monthTotal > 0 
            ? Math.round((monthCompleted / monthTotal) * 100) 
            : 100,
        },
        pendingRequests,
      },
    });
  } catch (error: any) {
    console.error('Get booking stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get booking statistics',
      error: error.message,
    });
  }
};
