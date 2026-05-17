import { Router } from 'express';
import discoverController from '../controllers/discover.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Discover profiles (auth optional — enriches with connection status if logged in)
router.get('/', optionalAuth, discoverController.discoverProfiles);

// Public profile view (auth optional for basic fields)
router.get('/profile/:user_id', optionalAuth, discoverController.getPublicProfile);

export default router;
