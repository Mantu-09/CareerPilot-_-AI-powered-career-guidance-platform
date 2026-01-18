import { Router } from 'express';
import * as propertyController from '../controllers/property.controller';

const router = Router();

// Public routes
router.get('/', propertyController.getProperties);
router.get('/featured', propertyController.getFeaturedProperties);
router.get('/popular-cities', propertyController.getPopularCities);
router.get('/:id', propertyController.getPropertyById);

// Protected routes (would require auth middleware in production)
router.post('/', propertyController.createProperty);
router.put('/:id', propertyController.updateProperty);
router.delete('/:id', propertyController.deleteProperty);
router.patch('/:id/publish', propertyController.publishProperty);

export default router;
