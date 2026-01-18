import { Router } from 'express';
import * as ownerController from '../controllers/owner.controller';

const router = Router();

// Owner registration & profile
router.post('/register', ownerController.registerOwner);
router.get('/user/:userId', ownerController.getOwnerByUserId);
router.get('/:id', ownerController.getOwnerProfile);
router.put('/:id', ownerController.updateOwnerProfile);

// Dashboard
router.get('/:id/dashboard', ownerController.getOwnerDashboard);
router.get('/:id/properties', ownerController.getOwnerProperties);

// Verification
router.post('/:id/verify', ownerController.submitVerification);

export default router;
