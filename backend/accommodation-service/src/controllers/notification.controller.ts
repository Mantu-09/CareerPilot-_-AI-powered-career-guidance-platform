import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Notification } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { emitUnreadCount } from '../utils/socketEmit';

// ============================================
// Notification Controller
// ============================================

/**
 * Get notifications for current user
 */
export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { page = '1', limit = '20' } = req.query;

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string)));
    const offset = (pageNum - 1) * limitNum;

    const { rows: notifications, count: total } = await Notification.findAndCountAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit: limitNum,
      offset,
    });

    const unreadCount = await Notification.count({
      where: { user_id: userId, is_read: false },
    });

    const parsed = notifications.map(n => {
      const data = n.toJSON() as any;
      try { data.metadata = JSON.parse(data.metadata || '{}'); } catch { data.metadata = {}; }
      return data;
    });

    res.json({
      success: true,
      data: {
        notifications: parsed,
        total,
        unread_count: unreadCount,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch notifications', error: error.message });
  }
};

/**
 * Mark all notifications as read
 */
export const markAllRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;

    await Notification.update(
      { is_read: true },
      { where: { user_id: userId, is_read: false } }
    );

    // Real-time: push zero count to user's socket room
    emitUnreadCount(userId, 0);

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to mark notifications', error: error.message });
  }
};

/**
 * Mark single notification as read
 */
export const markRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { id } = req.params;

    const notification = await Notification.findByPk(id);
    if (!notification || notification.user_id !== userId) {
      res.status(404).json({ success: false, message: 'Notification not found' });
      return;
    }

    notification.is_read = true;
    await notification.save();

    // Real-time: push updated unread count
    const remaining = await Notification.count({ where: { user_id: userId, is_read: false } });
    emitUnreadCount(userId, remaining);

    res.json({ success: true, data: notification });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to mark notification', error: error.message });
  }
};

/**
 * Delete a notification
 */
export const deleteNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { id } = req.params;

    const notification = await Notification.findByPk(id);
    if (!notification || notification.user_id !== userId) {
      res.status(404).json({ success: false, message: 'Notification not found' });
      return;
    }

    await notification.destroy();

    res.json({ success: true, message: 'Notification deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to delete notification', error: error.message });
  }
};

/**
 * Get unread count only
 */
export const getUnreadCount = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;

    const count = await Notification.count({
      where: { user_id: userId, is_read: false },
    });

    res.json({ success: true, data: { unread_count: count } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to get count', error: error.message });
  }
};

export default {
  getNotifications,
  markAllRead,
  markRead,
  deleteNotification,
  getUnreadCount,
};
