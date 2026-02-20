import { Router } from 'express';
import * as roomController from '../controllers/room.controller';

const router = Router();

// Get all rooms for a property (public)
router.get('/property/:propertyId', roomController.getRoomsByProperty);

// Get room summary by type (for display)
router.get('/property/:propertyId/summary', roomController.getRoomSummary);

// Get single room details
router.get('/:id', roomController.getRoomById);

// CRUD for property owners
router.post('/', roomController.createRoom);
router.put('/:id', roomController.updateRoom);
router.delete('/:id', roomController.deleteRoom);

// Bulk operations
router.post('/bulk', roomController.createBulkRooms);
router.put('/property/:propertyId/availability', roomController.updateRoomAvailability);

export default router;
