import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import RoommateProfile from '../models/RoommateProfile.model';

// ============================================
// requireRoommateProfile middleware
// Ensures the authenticated user has a RentMate profile.
// Must be chained AFTER `authenticate`.
// ============================================

export const requireRoommateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
        code: 'NOT_AUTHENTICATED',
      });
      return;
    }

    const profile = await RoommateProfile.findOne({
      where: { user_id: userId },
      attributes: ['id', 'display_name'],
    });

    if (!profile) {
      res.status(403).json({
        success: false,
        message: 'You need a RentMate profile to perform this action.',
        code: 'RENTMATE_PROFILE_REQUIRED',
      });
      return;
    }

    next();
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Profile check failed.',
      error: error.message,
    });
  }
};
