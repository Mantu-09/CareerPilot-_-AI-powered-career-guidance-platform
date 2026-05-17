import { Router } from 'express';
import safetyController from '../controllers/safety.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All safety endpoints require auth
router.use(authenticate);

// Block a user
router.post('/block/:user_id', safetyController.blockUser);

// Unblock a user
router.delete('/block/:user_id', safetyController.unblockUser);

// Report a user
router.post('/report/:user_id', safetyController.reportUser);

// Get blocked users list
router.get('/blocked', safetyController.getBlockedUsers);

export default router;
