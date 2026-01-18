import { Router } from 'express';
import {
  getDashboardStats,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAllEmployees,
  createEmployee,
  updateEmployee,
  terminateEmployee,
  getAuditLogs,
  getSystemHealth,
  getAnalytics
} from '../controllers/admin.controller';
import {
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicket,
  addTicketMessage,
  getTicketStats
} from '../controllers/support.controller';
import {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBooking,
  cancelBooking,
  getBookingStats
} from '../controllers/booking.controller';
import {
  getAllApplications,
  getApplicationById,
  reviewApplication,
  updateApplicationStatus,
  getApplicationStats
} from '../controllers/teacher.controller';
import {
  getAllTransactions,
  getTransactionById,
  getFinancialStats,
  getAllPayouts,
  processPayout
} from '../controllers/financial.controller';
import {
  getAllAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getAllFAQs,
  createFAQ,
  updateFAQ,
  deleteFAQ,
  getAllCareers,
  createCareer,
  updateCareer,
  deleteCareer
} from '../controllers/content.controller';
import {
  generateReport,
  exportReportCSV,
  getAuditLogReport
} from '../controllers/reports.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/permission.middleware';
import { UserRole, Permission } from '../types';

const router = Router();

// All admin routes require authentication
router.use(authenticate);

// All admin routes require admin role
router.use(authorize(
  UserRole.SUPER_ADMIN,
  UserRole.PLATFORM_ADMIN,
  UserRole.DEVELOPER,
  UserRole.SUPPORT,
  UserRole.CONTENT_MANAGER,
  UserRole.MODERATOR,
  UserRole.ADMIN
));

/**
 * Dashboard
 */
router.get('/dashboard', getDashboardStats);

/**
 * User Management Routes
 */
router.get('/users', requirePermission(Permission.VIEW_USERS), getAllUsers);
router.get('/users/:id', requirePermission(Permission.VIEW_USERS), getUserById);
router.put('/users/:id', requirePermission(Permission.EDIT_USERS), updateUser);
router.delete('/users/:id', requirePermission(Permission.DELETE_USERS), deleteUser);

/**
 * Employee Management Routes
 */
router.get('/employees', requirePermission(Permission.VIEW_EMPLOYEES), getAllEmployees);
router.post('/employees', requirePermission(Permission.CREATE_EMPLOYEES), createEmployee);
router.put('/employees/:id', requirePermission(Permission.EDIT_EMPLOYEES), updateEmployee);
router.post('/employees/:id/terminate', requirePermission(Permission.DELETE_EMPLOYEES), terminateEmployee);

/**
 * Audit Logs
 */
router.get('/audit-logs', requirePermission(Permission.VIEW_AUDIT_LOGS), getAuditLogs);

/**
 * System Health & Analytics
 */
router.get('/system/health', requirePermission(Permission.VIEW_SYSTEM_HEALTH), getSystemHealth);
router.get('/analytics', requirePermission(Permission.VIEW_ANALYTICS), getAnalytics);

/**
 * Support Tickets Routes
 */
router.get('/support/tickets', requirePermission(Permission.VIEW_USERS), getAllTickets);
router.get('/support/tickets/stats', requirePermission(Permission.VIEW_USERS), getTicketStats);
router.get('/support/tickets/:id', requirePermission(Permission.VIEW_USERS), getTicketById);
router.post('/support/tickets', requirePermission(Permission.EDIT_USERS), createTicket);
router.put('/support/tickets/:id', requirePermission(Permission.EDIT_USERS), updateTicket);
router.post('/support/tickets/:id/messages', requirePermission(Permission.EDIT_USERS), addTicketMessage);

/**
 * Booking Management Routes
 */
router.get('/bookings', requirePermission(Permission.VIEW_USERS), getAllBookings);
router.get('/bookings/stats', requirePermission(Permission.VIEW_USERS), getBookingStats);
router.get('/bookings/:id', requirePermission(Permission.VIEW_USERS), getBookingById);
router.post('/bookings', requirePermission(Permission.EDIT_USERS), createBooking);
router.put('/bookings/:id', requirePermission(Permission.EDIT_USERS), updateBooking);
router.post('/bookings/:id/cancel', requirePermission(Permission.EDIT_USERS), cancelBooking);

/**
 * Teacher Application Routes
 */
router.get('/teachers/applications', requirePermission(Permission.VIEW_USERS), getAllApplications);
router.get('/teachers/applications/stats', requirePermission(Permission.VIEW_USERS), getApplicationStats);
router.get('/teachers/applications/:id', requirePermission(Permission.VIEW_USERS), getApplicationById);
router.post('/teachers/applications/:id/review', requirePermission(Permission.EDIT_USERS), reviewApplication);
router.put('/teachers/applications/:id/status', requirePermission(Permission.EDIT_USERS), updateApplicationStatus);

/**
 * Financial Management Routes
 */
router.get('/financial/transactions', requirePermission(Permission.VIEW_USERS), getAllTransactions);
router.get('/financial/transactions/stats', requirePermission(Permission.VIEW_USERS), getFinancialStats);
router.get('/financial/transactions/:id', requirePermission(Permission.VIEW_USERS), getTransactionById);
router.get('/financial/payouts', requirePermission(Permission.VIEW_USERS), getAllPayouts);
router.post('/financial/payouts/:id/process', requirePermission(Permission.EDIT_USERS), processPayout);

/**
 * Content Management Routes - Announcements
 */
router.get('/content/announcements', requirePermission(Permission.VIEW_USERS), getAllAnnouncements);
router.post('/content/announcements', requirePermission(Permission.EDIT_USERS), createAnnouncement);
router.put('/content/announcements/:id', requirePermission(Permission.EDIT_USERS), updateAnnouncement);
router.delete('/content/announcements/:id', requirePermission(Permission.DELETE_USERS), deleteAnnouncement);

/**
 * Content Management Routes - FAQs
 */
router.get('/content/faqs', requirePermission(Permission.VIEW_USERS), getAllFAQs);
router.post('/content/faqs', requirePermission(Permission.EDIT_USERS), createFAQ);
router.put('/content/faqs/:id', requirePermission(Permission.EDIT_USERS), updateFAQ);
router.delete('/content/faqs/:id', requirePermission(Permission.DELETE_USERS), deleteFAQ);

/**
 * Content Management Routes - Careers
 */
router.get('/content/careers', requirePermission(Permission.VIEW_USERS), getAllCareers);
router.post('/content/careers', requirePermission(Permission.EDIT_USERS), createCareer);
router.put('/content/careers/:id', requirePermission(Permission.EDIT_USERS), updateCareer);
router.delete('/content/careers/:id', requirePermission(Permission.DELETE_USERS), deleteCareer);

/**
 * Reports & Export Routes
 */
router.get('/reports/generate', requirePermission(Permission.VIEW_USERS), generateReport);
router.get('/reports/export-csv', requirePermission(Permission.VIEW_USERS), exportReportCSV);
router.get('/reports/audit-logs', requirePermission(Permission.VIEW_AUDIT_LOGS), getAuditLogReport);

export default router;
