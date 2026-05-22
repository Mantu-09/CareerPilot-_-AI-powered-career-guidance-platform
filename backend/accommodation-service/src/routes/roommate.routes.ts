import { Router } from 'express';
import roommateController from '../controllers/roommate.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// ============================================
// RentMate - Smart Roommate Matching Routes
// ============================================

/** POST /profile — Create/upsert profile (legacy onboarding, user_id from body) */
router.post('/profile', roommateController.createOrUpdateProfile);

/** PATCH /profile/me — Secure update using JWT (user_id from token) */
router.patch('/profile/me', authenticate, roommateController.updateMyProfile);

/** GET /profile/me — Get own profile */
router.get('/profile/me', roommateController.getMyProfile);

/** GET /profile/:id — Get profile by ID */
router.get('/profile/:id', roommateController.getProfileById);

/** GET /matches/find — Find compatible roommates */
router.get('/matches/find', roommateController.findMatches);

/** POST /matches/action — Like/pass/block */
router.post('/matches/action', roommateController.likeOrPass);

/** GET /matches/my — JWT-secure: mutual matches sorted by score (new My Matches section) */
router.get('/matches/my', authenticate, roommateController.getMyMatchesMutual);

/** GET /matches/new-since — JWT-secure: count of new mutual matches since ISO date (nudge polling) */
router.get('/matches/new-since', authenticate, roommateController.getNewMatchesSince);

/** POST /matches/recompute-all — Admin: seed computed_matches for ALL existing profiles */
router.post('/matches/recompute-all', roommateController.recomputeAllMatches);


/** POST /matches/:match_id/share-contact */
router.post('/matches/:match_id/share-contact', roommateController.shareContact);

/** POST /profile/:profile_id/report */
router.post('/profile/:profile_id/report', roommateController.reportProfile);

/** PATCH /privacy — Update privacy settings */
router.patch('/privacy', roommateController.updatePrivacySettings);

/** POST /toggle-active — Toggle profile visibility */
router.post('/toggle-active', roommateController.toggleActiveStatus);

export default router;
