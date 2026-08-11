import { Router } from 'express';
import * as propertyController from '../controllers/property.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes — listing/search pages
router.get('/', propertyController.getProperties);
router.get('/featured', propertyController.getFeaturedProperties);
router.get('/popular-cities', propertyController.getPopularCities);
router.get('/:id', propertyController.getPropertyById);

// Write operations require authentication (property owner or admin only)
// Note: controllers must additionally verify req.user.userId matches property ownerId
router.post('/', authenticate, propertyController.createProperty);
router.put('/:id', authenticate, propertyController.updateProperty);
router.delete('/:id', authenticate, propertyController.deleteProperty);
router.patch('/:id/publish', authenticate, propertyController.publishProperty);

export default router;
