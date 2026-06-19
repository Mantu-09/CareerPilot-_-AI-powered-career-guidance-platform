import { Router } from 'express';
import notificationController from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth.middleware';
import { pollLimiter } from '../middleware/pollLimiter';

const router = Router();

// All notification endpoints require auth
router.use(authenticate);

// Get notifications
router.get('/', notificationController.getNotifications);

// Get unread count — uses pollLimiter (30 req/min) instead of global limit
router.get('/unread-count', pollLimiter, notificationController.getUnreadCount);

// Mark all as read
router.patch('/read-all', notificationController.markAllRead);

// Mark single as read
router.patch('/:id/read', notificationController.markRead);

// Delete notification
router.delete('/:id', notificationController.deleteNotification);

export default router;
