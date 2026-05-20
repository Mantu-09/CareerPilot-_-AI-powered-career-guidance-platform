import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { RoommateProfile, ConnectionRequest } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { getBlockedUserIds } from '../middleware/block.middleware';

// ============================================
// Discover Controller
// Browsable directory of all users with search
// ============================================

/**
 * Discover roommate profiles with search and filters
 */
export const discoverProfiles = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user?.userId;
    const {
      search,
      city,
      university,
      page = '1',
      limit = '20',
      budget_min,
      budget_max,
      sleep_schedule,
      food_preference,
      smoking,
      pet_friendly,
      personality_type,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string)));
    const offset = (pageNum - 1) * limitNum;

    // Build where clause
    // Only require is_actively_searching — is_profile_complete can be null for real users
    // who onboarded before this flag was added. display_name ensures minimal profile quality.
    const whereClause: any = {
      is_actively_searching: true,
      display_name: { [Op.ne]: null },
    };


    // Exclude current user
    if (userId) {
      const myProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
      if (myProfile) {
        whereClause.id = { [Op.ne]: myProfile.id };
      }

      // Exclude blocked users
      const blockedIds = await getBlockedUserIds(userId);
      if (blockedIds.length > 0) {
        whereClause.user_id = { [Op.notIn]: blockedIds };
      }
    }

    // Search by name, city, or university
    if (search) {
      const s = `%${search}%`;
      whereClause[Op.or as any] = [
        { display_name: { [Op.iLike]: s } },
        { preferred_cities: { [Op.iLike]: s } },
        { institution_or_company: { [Op.iLike]: s } },
        { bio: { [Op.iLike]: s } },
      ];
    }

    // City filter
    if (city) {
      whereClause.preferred_cities = { [Op.iLike]: `%${city}%` };
    }

    // University/company filter
    if (university) {
      whereClause.institution_or_company = { [Op.iLike]: `%${university}%` };
    }

    // Budget range filter
    if (budget_min) {
      whereClause.budget_max = { [Op.gte]: parseInt(budget_min as string) };
    }
    if (budget_max) {
      whereClause.budget_min = { [Op.lte]: parseInt(budget_max as string) };
    }

    // Lifestyle filters
    if (sleep_schedule) whereClause.sleep_schedule = sleep_schedule;
    if (food_preference) whereClause.food_preference = food_preference;
    if (smoking) whereClause.smoking = smoking;
    if (pet_friendly === 'true') whereClause.pet_friendly = true;
    if (personality_type) whereClause.personality_type = personality_type;

    const { rows: profiles, count: total } = await RoommateProfile.findAndCountAll({
      where: whereClause,
      order: [['last_active', 'DESC']],
      limit: limitNum,
      offset,
    });

    // Enrich with connection status
    const enriched = await Promise.all(
      profiles.map(async (profile) => {
        const data = profile.toJSON() as any;

        // Parse JSON fields
        try { data.interests = JSON.parse(data.interests || '[]'); } catch { data.interests = []; }
        try { data.preferred_cities = JSON.parse(data.preferred_cities || '[]'); } catch { data.preferred_cities = []; }
        data.preferred_city = data.preferred_cities[0] || '';

        // Connection status
        if (userId) {
          const conn = await ConnectionRequest.findOne({
            where: {
              [Op.or]: [
                { sender_id: userId, receiver_id: data.user_id },
                { sender_id: data.user_id, receiver_id: userId },
              ],
            },
          });

          if (conn) {
            if (conn.status === 'accepted') {
              data.connection_status = 'connected';
            } else if (conn.status === 'pending' && conn.sender_id === userId) {
              data.connection_status = 'pending_sent';
            } else if (conn.status === 'pending' && conn.receiver_id === userId) {
              data.connection_status = 'pending_received';
            } else {
              data.connection_status = conn.status;
            }
            data.connection_request_id = conn.id;
          } else {
            data.connection_status = 'none';
          }
        }

        // Remove sensitive fields
        delete data.user_id;
        // Keep user_id for connection button
        data.user_id = profile.user_id;

        return data;
      })
    );

    res.json({
      success: true,
      data: {
        profiles: enriched,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('Error discovering profiles:', error);
    res.status(500).json({ success: false, message: 'Failed to discover profiles', error: error.message });
  }
};

/**
 * Get public profile by user ID
 */
export const getPublicProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const currentUserId = (req as AuthRequest).user?.userId;
    const { user_id } = req.params;

    const profile = await RoommateProfile.findOne({ where: { user_id } });
    if (!profile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    const data = profile.toJSON() as any;

    // Safe-parse array fields — DB may store as JSON string, plain string, or already-parsed Array
    const safeParse = (raw: any, fallback: any[] = []): any[] => {
      if (!raw) return fallback;
      if (Array.isArray(raw)) return raw;
      try { const p = JSON.parse(raw); return Array.isArray(p) ? p : [p]; }
      catch { return raw ? [raw] : fallback; }
    };

    data.interests       = safeParse(data.interests);
    data.preferred_cities = safeParse(data.preferred_cities);
    data.languages       = safeParse(data.languages);
    data.preferred_city  = data.preferred_cities[0] || '';

    // Connection status
    if (currentUserId && currentUserId !== user_id) {
      const conn = await ConnectionRequest.findOne({
        where: {
          [Op.or]: [
            { sender_id: currentUserId, receiver_id: user_id },
            { sender_id: user_id, receiver_id: currentUserId },
          ],
        },
      });

      if (conn) {
        if (conn.status === 'accepted') data.connection_status = 'connected';
        else if (conn.status === 'pending' && conn.sender_id === currentUserId) data.connection_status = 'pending_sent';
        else if (conn.status === 'pending' && conn.receiver_id === currentUserId) data.connection_status = 'pending_received';
        else data.connection_status = conn.status;
        data.connection_request_id = conn.id;
      } else {
        data.connection_status = 'none';
      }
    }

    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile', error: error.message });
  }
};

export default {
  discoverProfiles,
  getPublicProfile,
};
