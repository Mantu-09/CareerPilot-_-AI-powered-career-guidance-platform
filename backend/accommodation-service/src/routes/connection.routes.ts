import { Router } from 'express';
import connectionController from '../controllers/connection.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All connection endpoints require auth
router.use(authenticate);

// Send a connection request
router.post('/request', connectionController.sendRequest);

// Get received pending requests
router.get('/requests/received', connectionController.getReceivedRequests);

// Get sent requests
router.get('/requests/sent', connectionController.getSentRequests);

// Accept request (receiver only)
router.patch('/request/:id/accept', connectionController.acceptRequest);

// Decline request (receiver only)
router.patch('/request/:id/decline', connectionController.declineRequest);

// Withdraw sent request (sender only)
router.delete('/request/:id', connectionController.withdrawRequest);

// Get all accepted connections
router.get('/list', connectionController.getConnections);

// Get connection status with a specific user
router.get('/status/:user_id', connectionController.getConnectionStatus);

// Remove a connection
router.delete('/remove/:user_id', connectionController.removeConnection);

export default router;
