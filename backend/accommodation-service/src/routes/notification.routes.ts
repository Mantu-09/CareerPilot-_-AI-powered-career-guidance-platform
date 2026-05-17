import { Router } from 'express';
import notificationController from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All notification endpoints require auth
router.use(authenticate);

// Get notifications
router.get('/', notificationController.getNotifications);

// Get unread count
router.get('/unread-count', notificationController.getUnreadCount);

// Mark all as read
router.patch('/read-all', notificationController.markAllRead);

// Mark single as read
router.patch('/:id/read', notificationController.markRead);

// Delete notification
router.delete('/:id', notificationController.deleteNotification);

export default router;
