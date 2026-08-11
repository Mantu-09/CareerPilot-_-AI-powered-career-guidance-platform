import { Router } from 'express';
import roommateController from '../controllers/roommate.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// ============================================
// RentMate - Smart Roommate Matching Routes
// ============================================

// All routes require authentication — roommate matching is a personal feature
// that requires a known identity. user_id must come from the JWT, not the body.
router.use(authenticate);

/** POST /profile — Create/upsert profile (user_id is taken from JWT, not body) */
router.post('/profile', roommateController.createOrUpdateProfile);

/** PATCH /profile/me — Secure update using JWT */
router.patch('/profile/me', roommateController.updateMyProfile);

/** GET /profile/me — Get own profile */
router.get('/profile/me', roommateController.getMyProfile);

/** GET /profile/:id — Get profile by ID */
router.get('/profile/:id', roommateController.getProfileById);

/** GET /matches/find — Find compatible roommates */
router.get('/matches/find', roommateController.findMatches);

/** POST /matches/action — Like/pass/block */
router.post('/matches/action', roommateController.likeOrPass);

/** GET /matches/my — Mutual matches sorted by score */
router.get('/matches/my', roommateController.getMyMatchesMutual);

/** GET /matches/new-since — Count of new mutual matches since ISO date */
router.get('/matches/new-since', roommateController.getNewMatchesSince);

/** POST /matches/recompute-all — Admin: seed computed_matches for ALL existing profiles
 *  Heavy operation — requires admin role to prevent DoS */
router.post('/matches/recompute-all', (req, res, next) => {
  const user = (req as any).user;
  if (!['admin', 'super_admin', 'platform_admin'].includes(user?.role)) {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
}, roommateController.recomputeAllMatches);

/** POST /matches/:match_id/share-contact */
router.post('/matches/:match_id/share-contact', roommateController.shareContact);

/** POST /profile/:profile_id/report */
router.post('/profile/:profile_id/report', roommateController.reportProfile);

/** PATCH /privacy — Update privacy settings */
router.patch('/privacy', roommateController.updatePrivacySettings);

/** POST /toggle-active — Toggle profile visibility */
router.post('/toggle-active', roommateController.toggleActiveStatus);

export default router;
