import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Booking, BookingFeedback } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import { sequelize } from '../config/database';

/**
 * Generate unique booking ID
 */
const generateBookingId = async (): Promise<string> => {
  const count = await Booking.count();
  return `BK-${String(count + 1).padStart(6, '0')}`;
};

/**
 * Get All Bookings
 */
export const getAllBookings = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      sessionType,
      startDate,
      endDate,
      search,
      sortBy = 'scheduledDate',
      sortOrder = 'DESC',
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (status) where.status = status;
    if (sessionType) where.sessionType = sessionType;

    if (startDate || endDate) {
      where.scheduledDate = {};
      if (startDate) where.scheduledDate[Op.gte] = new Date(startDate as string);
      if (endDate) where.scheduledDate[Op.lte] = new Date(endDate as string);
    }

    if (search) {
      where[Op.or] = [
        { bookingId: { [Op.iLike]: `%${search}%` } },
        { studentName: { [Op.iLike]: `%${search}%` } },
        { studentEmail: { [Op.iLike]: `%${search}%` } },
        { counselorName: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows: bookings, count: total } = await Booking.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]],
      include: [
        {
          model: BookingFeedback,
          as: 'feedback',
          required: false,
        },
      ],
    });

    res.json({
      success: true,
      data: {
        bookings,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
    });
  }
};

/**
 * Get Booking by ID
 */
export const getBookingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findByPk(id, {
      include: [
        {
          model: BookingFeedback,
          as: 'feedback',
          required: false,
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    res.json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    logger.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking',
    });
  }
};

/**
 * Create Booking
 */
export const createBooking = async (req: Request, res: Response) => {
  try {
    const {
      studentId,
      studentName,
      studentEmail,
      studentPhone,
      counselorId,
      counselorName,
      counselorSpecialization,
      sessionType,
      scheduledDate,
      scheduledTime,
      duration,
      amount,
      notes,
    } = req.body;

    const bookingId = await generateBookingId();

    const booking = await Booking.create({
      bookingId,
      studentId,
      studentName,
      studentEmail,
      studentPhone,
      counselorId,
      counselorName,
      counselorSpecialization,
      sessionType,
      scheduledDate,
      scheduledTime,
      duration: duration || 60,
      amount,
      currency: 'INR',
      status: 'upcoming',
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: { booking },
    });
  } catch (error) {
    logger.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
    });
  }
};

/**
 * Update Booking
 */
export const updateBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      status,
      scheduledDate,
      scheduledTime,
      duration,
      notes,
      meetingLink,
      location,
      cancellationReason,
    } = req.body;

    const booking = await Booking.findByPk(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Update fields
    if (status !== undefined) {
      booking.status = status;
      if (status === 'completed') booking.completedAt = new Date();
      if (status === 'cancelled') booking.cancelledAt = new Date();
    }
    if (scheduledDate !== undefined) booking.scheduledDate = scheduledDate;
    if (scheduledTime !== undefined) booking.scheduledTime = scheduledTime;
    if (duration !== undefined) booking.duration = duration;
    if (notes !== undefined) booking.notes = notes;
    if (meetingLink !== undefined) booking.meetingLink = meetingLink;
    if (location !== undefined) booking.location = location;
    if (cancellationReason !== undefined) booking.cancellationReason = cancellationReason;

    await booking.save();

    res.json({
      success: true,
      message: 'Booking updated successfully',
      data: { booking },
    });
  } catch (error) {
    logger.error('Error updating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking',
    });
  }
};

/**
 * Cancel Booking
 */
export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { cancellationReason } = req.body;

    const booking = await Booking.findByPk(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    booking.status = 'cancelled';
    booking.cancelledAt = new Date();
    booking.cancellationReason = cancellationReason;

    await booking.save();

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking },
    });
  } catch (error) {
    logger.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
    });
  }
};

/**
 * Get Booking Statistics
 */
export const getBookingStats = async (req: Request, res: Response) => {
  try {
    const totalBookings = await Booking.count();
    const upcoming = await Booking.count({ where: { status: 'upcoming' } });
    const completed = await Booking.count({ where: { status: 'completed' } });
    const cancelled = await Booking.count({ where: { status: 'cancelled' } });
    const noShow = await Booking.count({ where: { status: 'no_show' } });

    // Today's bookings
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayBookings = await Booking.count({
      where: {
        scheduledDate: today,
        status: { [Op.in]: ['upcoming', 'completed'] },
      },
    });

    // Total revenue
    const revenueResult = await Booking.findAll({
      where: { status: 'completed' },
      attributes: [
        [sequelize.fn('SUM', sequelize.col('amount')), 'totalRevenue'],
      ],
      raw: true,
    }) as unknown as { totalRevenue: number }[];

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    // Average rating
    const avgRatingResult = await BookingFeedback.findAll({
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'avgRating'],
      ],
      raw: true,
    }) as unknown as { avgRating: number }[];

    const avgRating = avgRatingResult[0]?.avgRating || 0;

    res.json({
      success: true,
      data: {
        totalBookings,
        upcoming,
        completed,
        cancelled,
        noShow,
        todayBookings,
        totalRevenue: Number(totalRevenue),
        avgRating: Number(avgRating).toFixed(1),
      },
    });
  } catch (error) {
    logger.error('Error fetching booking stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking statistics',
    });
  }
};
