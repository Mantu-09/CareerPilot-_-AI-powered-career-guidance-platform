import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';

const router = Router();

// Admin property management
router.post('/properties', adminController.createAdminProperty);
router.get('/properties', adminController.getAdminProperties);
router.put('/properties/:id', adminController.updateProperty);
router.put('/properties/:id/verify', adminController.verifyProperty);
router.put('/properties/:id/toggle-status', adminController.togglePropertyStatus);
router.put('/properties/activate-all-draft', adminController.activateAllDraftProperties);
router.post('/properties/:id/images', adminController.addPropertyImages);
router.put('/properties/:id/amenities', adminController.updatePropertyAmenities);
router.post('/properties/:id/rooms', adminController.addPropertyRoom);
router.delete('/properties/:id', adminController.deleteProperty);

// Admin owner management
router.get('/owners', adminController.getOwners);
router.put('/owners/:id/verify', adminController.verifyOwner);
router.delete('/owners/:id', adminController.deleteOwner);

// Stats
router.get('/stats', adminController.getAdminStats);

export default router;
