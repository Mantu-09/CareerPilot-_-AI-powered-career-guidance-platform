import { Router } from 'express';
import connectionController from '../controllers/connection.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoommateProfile } from '../middleware/requireRoommateProfile';

const router = Router();

// All connection endpoints require auth
router.use(authenticate);

// ─── Actions requiring a full RentMate profile ───────────────────────────────

// Send a connection request
router.post('/request', requireRoommateProfile, connectionController.sendRequest);

// Accept request (receiver only)
router.patch('/request/:id/accept', requireRoommateProfile, connectionController.acceptRequest);

// Decline request (receiver only)
router.patch('/request/:id/decline', requireRoommateProfile, connectionController.declineRequest);

// Withdraw sent request (sender only)
router.delete('/request/:id', requireRoommateProfile, connectionController.withdrawRequest);

// ─── Read-only: any authenticated user ────────────────────────────────────────

// Get received pending requests
router.get('/requests/received', connectionController.getReceivedRequests);

// Get sent requests
router.get('/requests/sent', connectionController.getSentRequests);

// Get all accepted connections
router.get('/list', connectionController.getConnections);

// Get connection status with a specific user
router.get('/status/:user_id', connectionController.getConnectionStatus);

// Remove a connection
router.delete('/remove/:user_id', requireRoommateProfile, connectionController.removeConnection);

export default router;

