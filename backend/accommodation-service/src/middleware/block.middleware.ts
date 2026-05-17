import { Op } from 'sequelize';
import { UserBlock } from '../models';

// ============================================
// Block Check Utility
// Returns true if either user has blocked the other
// ============================================

/**
 * Check if a block exists between two users (in either direction).
 */
export const isBlocked = async (userA: string, userB: string): Promise<boolean> => {
  const block = await UserBlock.findOne({
    where: {
      [Op.or]: [
        { blocker_id: userA, blocked_id: userB },
        { blocker_id: userB, blocked_id: userA },
      ],
    },
  });
  return !!block;
};

/**
 * Get all user IDs that a specific user has blocked OR has been blocked by.
 * Useful for filtering discover/search results.
 */
export const getBlockedUserIds = async (userId: string): Promise<string[]> => {
  const blocks = await UserBlock.findAll({
    where: {
      [Op.or]: [
        { blocker_id: userId },
        { blocked_id: userId },
      ],
    },
  });

  const ids = new Set<string>();
  blocks.forEach(b => {
    if (b.blocker_id === userId) ids.add(b.blocked_id);
    else ids.add(b.blocker_id);
  });

  return Array.from(ids);
};
