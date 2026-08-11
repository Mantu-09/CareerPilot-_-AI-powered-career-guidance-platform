import { Router } from 'express';
import * as bookingController from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Read-only public routes — property pages need to show availability
router.get('/property/:propertyId', bookingController.getPropertyBookings);

// All write operations and personal data require authentication
router.use(authenticate);

// Create booking
router.post('/', bookingController.createBooking);

// Get booking
router.get('/:id', bookingController.getBookingById);

// Student bookings (own only — controller must enforce userId === req.user.userId)
router.get('/student/:studentId', bookingController.getStudentBookings);

// Owner's all bookings
router.get('/owner/:ownerId', bookingController.getOwnerBookings);

// Update booking status
router.patch('/:id/status', bookingController.updateBookingStatus);

// Cancel booking
router.patch('/:id/cancel', bookingController.cancelBooking);

export default router;
