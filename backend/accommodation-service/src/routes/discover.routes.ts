import { Router } from 'express';
import discoverController from '../controllers/discover.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';
import { requireRoommateProfile } from '../middleware/requireRoommateProfile';

const router = Router();

// Discover profiles — logged-in users can browse even without a RentMate profile
router.get('/', optionalAuth, discoverController.discoverProfiles);

// Full profile view — requires a RentMate profile (gated action)
router.get('/profile/:user_id', authenticate, requireRoommateProfile, discoverController.getPublicProfile);

export default router;

