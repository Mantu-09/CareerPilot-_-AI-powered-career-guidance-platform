import { Router } from 'express';
import * as bookingController from '../controllers/booking.controller';

const router = Router();

// Create booking
router.post('/', bookingController.createBooking);

// Get booking
router.get('/:id', bookingController.getBookingById);

// Student bookings
router.get('/student/:studentId', bookingController.getStudentBookings);

// Property bookings (for owner)
router.get('/property/:propertyId', bookingController.getPropertyBookings);

// Owner's all bookings
router.get('/owner/:ownerId', bookingController.getOwnerBookings);

// Update booking status
router.patch('/:id/status', bookingController.updateBookingStatus);

// Cancel booking
router.patch('/:id/cancel', bookingController.cancelBooking);

export default router;
