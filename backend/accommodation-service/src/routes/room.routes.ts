import { Router } from 'express';
import * as roomController from '../controllers/room.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes — listing pages need room info
router.get('/property/:propertyId', roomController.getRoomsByProperty);
router.get('/property/:propertyId/summary', roomController.getRoomSummary);
router.get('/:id', roomController.getRoomById);

// All write operations require authentication (property owner only)
router.post('/', authenticate, roomController.createRoom);
router.put('/:id', authenticate, roomController.updateRoom);
router.delete('/:id', authenticate, roomController.deleteRoom);
router.post('/bulk', authenticate, roomController.createBulkRooms);
router.put('/property/:propertyId/availability', authenticate, roomController.updateRoomAvailability);

export default router;
