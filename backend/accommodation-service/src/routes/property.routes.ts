import { Router } from 'express';
import * as propertyController from '../controllers/property.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Public routes — listing/search pages (optionalAuth enables owner/admin full view while shaping public PII)
router.get('/', optionalAuth, propertyController.getProperties);
router.get('/featured', optionalAuth, propertyController.getFeaturedProperties);
router.get('/popular-cities', propertyController.getPopularCities);
router.get('/:id/contact', authenticate, propertyController.getPropertyOwnerContact);
router.get('/:id', optionalAuth, propertyController.getPropertyById);

// Write operations require authentication (property owner or admin only)
// Note: controllers must additionally verify req.user.userId matches property ownerId
router.post('/', authenticate, propertyController.createProperty);
router.put('/:id', authenticate, propertyController.updateProperty);
router.delete('/:id', authenticate, propertyController.deleteProperty);
router.patch('/:id/publish', authenticate, propertyController.publishProperty);

export default router;
