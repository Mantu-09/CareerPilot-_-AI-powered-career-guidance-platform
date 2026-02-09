import { Router } from 'express';
import * as uploadController from '../controllers/upload.controller';

const router = Router();

// Upload images
router.post('/images', uploadController.uploadPropertyImages);

export default router;
