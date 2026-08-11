import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  getDashboard,
  getAnalytics,
  getEarnings,
  getSchedule,
  updateAvailability,
} from '../controllers/teacherPortal.controller';
import {
  getClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
  toggleClassPublish,
  getClassStats,
} from '../controllers/class.controller';
import {
  getStudents,
  getStudentById,
  addStudent,
  updateStudent,
  updateStudentStatus,
  recordAttendance,
  updateProgress,
  getStudentStats,
} from '../controllers/student.controller';
import {
  getBookings,
  getPendingBookings,
  getTodaySessions,
  getBookingById,
  acceptBooking,
  rejectBooking,
  cancelBooking,
  completeSession,
  updateBookingNotes,
  rescheduleBooking,
  getBookingStats,
} from '../controllers/booking.controller';
import {
  getBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
  getBatchStudents,
  addBatchStudent,
  updateBatchStudent,
  deleteBatchStudent,
  recordFeePayment,
  getBatchStats,
} from '../controllers/batch.controller';
import {
  getPromotions,
  getPromotionById,
  createPromotion,
  updatePromotion,
  deletePromotion,
  togglePublish,
} from '../controllers/promotion.controller';

const router = Router();

// ============================================================
// ALL teacher portal routes require authentication.
// Controllers are additionally responsible for verifying that
// req.user.userId matches the :teacherId parameter to prevent
// one teacher from accessing another teacher's data (IDOR).
// ============================================================
router.use(authenticate);

// ==================== Dashboard Routes ====================
router.get('/:teacherId/dashboard', getDashboard);
router.get('/:teacherId/analytics', getAnalytics);
router.get('/:teacherId/earnings', getEarnings);
router.get('/:teacherId/schedule', getSchedule);
router.put('/:teacherId/availability', updateAvailability);

// ==================== Class Routes ====================
router.get('/:teacherId/classes', getClasses);
router.get('/:teacherId/classes/stats', getClassStats);
router.get('/:teacherId/classes/:classId', getClassById);
router.post('/:teacherId/classes', createClass);
router.put('/:teacherId/classes/:classId', updateClass);
router.delete('/:teacherId/classes/:classId', deleteClass);
router.patch('/:teacherId/classes/:classId/publish', toggleClassPublish);

// ==================== Student Routes ====================
router.get('/:teacherId/students', getStudents);
router.get('/:teacherId/students/stats', getStudentStats);
router.get('/:teacherId/students/:studentId', getStudentById);
router.post('/:teacherId/students', addStudent);
router.put('/:teacherId/students/:studentId', updateStudent);
router.patch('/:teacherId/students/:studentId/status', updateStudentStatus);
router.post('/:teacherId/students/:studentId/attendance', recordAttendance);
router.patch('/:teacherId/students/:studentId/progress', updateProgress);

// ==================== Booking Routes ====================
router.get('/:teacherId/bookings', getBookings);
router.get('/:teacherId/bookings/pending', getPendingBookings);
router.get('/:teacherId/bookings/today', getTodaySessions);
router.get('/:teacherId/bookings/stats', getBookingStats);
router.get('/:teacherId/bookings/:bookingId', getBookingById);
router.post('/:teacherId/bookings/:bookingId/accept', acceptBooking);
router.post('/:teacherId/bookings/:bookingId/reject', rejectBooking);
router.post('/:teacherId/bookings/:bookingId/cancel', cancelBooking);
router.post('/:teacherId/bookings/:bookingId/complete', completeSession);
router.patch('/:teacherId/bookings/:bookingId/notes', updateBookingNotes);
router.patch('/:teacherId/bookings/:bookingId/reschedule', rescheduleBooking);

// ==================== Batch Routes ====================
router.get('/:teacherId/batches/stats', getBatchStats);
router.get('/:teacherId/batches', getBatches);
router.get('/:teacherId/batches/:batchId', getBatchById);
router.post('/:teacherId/batches', createBatch);
router.put('/:teacherId/batches/:batchId', updateBatch);
router.delete('/:teacherId/batches/:batchId', deleteBatch);

// Batch Student Routes
router.get('/:teacherId/batches/:batchId/students', getBatchStudents);
router.post('/:teacherId/batches/:batchId/students', addBatchStudent);
router.put('/:teacherId/batches/:batchId/students/:studentId', updateBatchStudent);
router.delete('/:teacherId/batches/:batchId/students/:studentId', deleteBatchStudent);
router.patch('/:teacherId/batches/:batchId/students/:studentId/fee', recordFeePayment);

// ==================== Promotion Routes ====================
router.get('/:teacherId/promotions', getPromotions);
router.get('/:teacherId/promotions/:promotionId', getPromotionById);
router.post('/:teacherId/promotions', createPromotion);
router.put('/:teacherId/promotions/:promotionId', updatePromotion);
router.delete('/:teacherId/promotions/:promotionId', deletePromotion);
router.patch('/:teacherId/promotions/:promotionId/publish', togglePublish);

export default router;
