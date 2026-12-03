import { Router } from 'express';
import * as ownerController from '../controllers/owner.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Public: anyone can view a public owner profile (public-safe PII whitelist unless owner/admin)
router.get('/:id', optionalAuth, ownerController.getOwnerProfile);

// Authenticated: personal data or write operations
router.post('/register', authenticate, ownerController.registerOwner);
// /user/:userId returns full owner profile including contact — require auth
router.get('/user/:userId', authenticate, ownerController.getOwnerByUserId);
router.put('/:id', authenticate, ownerController.updateOwnerProfile);

// Dashboard and properties data — auth required
router.get('/:id/dashboard', authenticate, ownerController.getOwnerDashboard);
router.get('/:id/properties', authenticate, ownerController.getOwnerProperties);

// Verification — auth required
router.post('/:id/verify', authenticate, ownerController.submitVerification);

export default router;
