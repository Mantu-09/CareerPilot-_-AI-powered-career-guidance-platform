import { Router } from 'express';
import * as uploadController from '../controllers/upload.controller';

const router = Router();

// Upload property images (base64 array)
router.post('/images', uploadController.uploadPropertyImages);

// Upload single profile / cover photo (base64)
router.post('/profile-photo', uploadController.uploadProfilePhoto);
router.post('/cover-photo', uploadController.uploadCoverPhoto);

export default router;
