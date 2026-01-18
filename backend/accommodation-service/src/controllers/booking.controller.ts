import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Booking, Property, Room, PropertyOwner } from '../models';

/**
 * Create a booking request
 */
export const createBooking = async (req: Request, res: Response) => {
  try {
    const {
      property_id,
      room_id,
      student_id,
      check_in_date,
      check_out_date,
      occupancy_type,
      student_notes
    } = req.body;

    // Validate property exists and is active
    const property = await Property.findOne({
      where: { id: property_id, status: 'active' }
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found or not available'
      });
    }

    // Check room availability if room_id provided
    if (room_id) {
      const room = await Room.findOne({
        where: { id: room_id, property_id, is_available: true }
      });

      if (!room || room.available_beds <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Selected room is not available'
        });
      }
    }

    // Create booking
    const booking = await Booking.create({
      booking_number: Booking.generateBookingNumber(),
      property_id,
      room_id,
      student_id,
      check_in_date: new Date(check_in_date),
      check_out_date: check_out_date ? new Date(check_out_date) : undefined,
      occupancy_type,
      monthly_rent: property.min_rent,
      security_deposit: property.security_deposit,
      total_amount: property.min_rent + property.security_deposit,
      student_notes,
      booking_status: 'pending',
      payment_status: 'pending'
    });

    // Increment property inquiries count
    await property.increment('bookings_count');

    res.status(201).json({
      success: true,
      message: 'Booking request submitted successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get booking by ID
 */
export const getBookingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findOne({
      where: {
        [Op.or]: [
          { id },
          { booking_number: id }
        ]
      },
      include: [
        {
          model: Property,
          as: 'property',
          include: [
            {
              model: PropertyOwner,
              as: 'owner',
              attributes: ['id', 'owner_name', 'phone', 'email']
            }
          ]
        },
        {
          model: Room,
          as: 'room'
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking'
    });
  }
};

/**
 * Get student's bookings
 */
export const getStudentBookings = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    const { status, page = 1, limit = 10 } = req.query;

    const where: any = { student_id: studentId };
    if (status) where.booking_status = status;

    const { count, rows: bookings } = await Booking.findAndCountAll({
      where,
      include: [
        {
          model: Property,
          as: 'property',
          attributes: ['id', 'property_name', 'property_slug', 'city', 'locality', 'min_rent']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: {
        bookings,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching student bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings'
    });
  }
};

/**
 * Get property's bookings (for owner)
 */
export const getPropertyBookings = async (req: Request, res: Response) => {
  try {
    const { propertyId } = req.params;
    const { status, page = 1, limit = 20 } = req.query;

    const where: any = { property_id: propertyId };
    if (status) where.booking_status = status;

    const { count, rows: bookings } = await Booking.findAndCountAll({
      where,
      include: [
        {
          model: Room,
          as: 'room',
          attributes: ['id', 'room_number', 'room_name', 'room_type']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: {
        bookings,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching property bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings'
    });
  }
};

/**
 * Update booking status (for owner)
 */
export const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { booking_status, owner_notes, confirmation_code } = req.body;

    const booking = await Booking.findByPk(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const updateData: any = { booking_status };
    if (owner_notes) updateData.owner_notes = owner_notes;
    
    if (booking_status === 'confirmed') {
      updateData.confirmation_code = confirmation_code || 
        `CNF${Date.now().toString(36).toUpperCase()}`;
    }

    if (booking_status === 'cancelled') {
      updateData.cancelled_at = new Date();
    }

    await booking.update(updateData);

    // If confirmed, update room availability
    if (booking_status === 'confirmed' && booking.room_id) {
      const room = await Room.findByPk(booking.room_id);
      if (room && room.available_beds > 0) {
        await room.decrement('available_beds');
      }
    }

    // If cancelled and was confirmed, restore room availability
    if (booking_status === 'cancelled' && booking.room_id) {
      const previousStatus = booking.booking_status;
      if (previousStatus === 'confirmed' || previousStatus === 'active') {
        const room = await Room.findByPk(booking.room_id);
        if (room) {
          await room.increment('available_beds');
        }
      }
    }

    res.json({
      success: true,
      message: `Booking ${booking_status} successfully`,
      data: booking
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking'
    });
  }
};

/**
 * Cancel booking (for student)
 */
export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await Booking.findByPk(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Can only cancel pending or confirmed bookings
    if (!['pending', 'confirmed'].includes(booking.booking_status)) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled'
      });
    }

    await booking.update({
      booking_status: 'cancelled',
      cancelled_at: new Date(),
      cancellation_reason
    });

    // Restore room availability if was confirmed
    if (booking.room_id && booking.booking_status === 'confirmed') {
      const room = await Room.findByPk(booking.room_id);
      if (room) {
        await room.increment('available_beds');
      }
    }

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking'
    });
  }
};

/**
 * Get owner's all bookings
 */
export const getOwnerBookings = async (req: Request, res: Response) => {
  try {
    const { ownerId } = req.params;
    const { status, page = 1, limit = 20 } = req.query;

    // Get owner's property IDs
    const properties = await Property.findAll({
      where: { owner_id: ownerId },
      attributes: ['id']
    });

    const propertyIds = properties.map(p => p.id);

    if (propertyIds.length === 0) {
      return res.json({
        success: true,
        data: {
          bookings: [],
          pagination: { total: 0, page: 1, limit: Number(limit), totalPages: 0 }
        }
      });
    }

    const where: any = { property_id: { [Op.in]: propertyIds } };
    if (status) where.booking_status = status;

    const { count, rows: bookings } = await Booking.findAndCountAll({
      where,
      include: [
        {
          model: Property,
          as: 'property',
          attributes: ['id', 'property_name', 'city']
        },
        {
          model: Room,
          as: 'room',
          attributes: ['id', 'room_number', 'room_type']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: {
        bookings,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching owner bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings'
    });
  }
};
