import { Router } from 'express';
import * as uploadController from '../controllers/upload.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All file upload routes require authentication to prevent:
// - DoS via disk space exhaustion
// - Malicious file uploads by anonymous actors
router.post('/images', authenticate, uploadController.uploadPropertyImages);
router.post('/profile-photo', authenticate, uploadController.uploadProfilePhoto);
router.post('/cover-photo', authenticate, uploadController.uploadCoverPhoto);

export default router;
