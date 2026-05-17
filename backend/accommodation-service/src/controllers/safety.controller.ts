import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { UserBlock, UserReport, ConnectionRequest, Conversation, RoommateProfile } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';

// ============================================
// Safety Controller — Block / Report / Hide
// ============================================

/**
 * Block a user
 */
export const blockUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { user_id: targetId } = req.params;

    if (userId === targetId) {
      res.status(400).json({ success: false, message: 'Cannot block yourself' });
      return;
    }

    // Check if already blocked
    const existing = await UserBlock.findOne({
      where: { blocker_id: userId, blocked_id: targetId },
    });
    if (existing) {
      res.status(409).json({ success: false, message: 'User already blocked' });
      return;
    }

    await UserBlock.create({ blocker_id: userId, blocked_id: targetId });

    // Remove any existing connection
    await ConnectionRequest.destroy({
      where: {
        [Op.or]: [
          { sender_id: userId, receiver_id: targetId },
          { sender_id: targetId, receiver_id: userId },
        ],
      },
    });

    res.json({ success: true, message: 'User blocked successfully' });
  } catch (error: any) {
    console.error('Error blocking user:', error);
    res.status(500).json({ success: false, message: 'Failed to block user', error: error.message });
  }
};

/**
 * Unblock a user
 */
export const unblockUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { user_id: targetId } = req.params;

    const deleted = await UserBlock.destroy({
      where: { blocker_id: userId, blocked_id: targetId },
    });

    if (!deleted) {
      res.status(404).json({ success: false, message: 'Block not found' });
      return;
    }

    res.json({ success: true, message: 'User unblocked' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to unblock user', error: error.message });
  }
};

/**
 * Report a user
 */
export const reportUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { user_id: targetId } = req.params;
    const { reason, details } = req.body;

    if (!reason) {
      res.status(400).json({ success: false, message: 'Reason is required' });
      return;
    }

    const validReasons = ['harassment', 'spam', 'fake_profile', 'inappropriate_content', 'other'];
    if (!validReasons.includes(reason)) {
      res.status(400).json({ success: false, message: 'Invalid report reason' });
      return;
    }

    await UserReport.create({
      reporter_id: userId,
      reported_id: targetId,
      reason,
      details: details?.substring(0, 1000),
    });

    res.json({ success: true, message: 'Report submitted. Thank you for helping keep our community safe.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to submit report', error: error.message });
  }
};

/**
 * Get blocked users list
 */
export const getBlockedUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;

    const blocks = await UserBlock.findAll({
      where: { blocker_id: userId },
      order: [['created_at', 'DESC']],
    });

    const enriched = await Promise.all(
      blocks.map(async (block) => {
        const profile = await RoommateProfile.findOne({ where: { user_id: block.blocked_id } });
        return {
          ...block.toJSON(),
          blocked_user: profile
            ? {
                user_id: block.blocked_id,
                display_name: profile.display_name,
                profile_photo_url: profile.profile_photo_url,
              }
            : null,
        };
      })
    );

    res.json({ success: true, data: enriched });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch blocked users', error: error.message });
  }
};

export default {
  blockUser,
  unblockUser,
  reportUser,
  getBlockedUsers,
};
