import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  checkRentmateProfile,
  createRentmateProfile,
  getMyRentmateProfile,
  updateRentmateProfile,
  searchRentmates,
  getRentmateProfileById,
  sendConnectionRequest,
  respondToConnection,
  getMyConnections,
  deleteRentmateProfile,
  getRentmateStats,
} from '../controllers/rentmate.controller';

const router = Router();

// =====================================================
// PUBLIC ROUTES (still need login but not rentmate profile)
// =====================================================

// Check if user has rentmate profile (for gateway)
router.get('/check', authenticate, checkRentmateProfile);

// Search rentmates - requires login but not rentmate profile
router.get('/search', authenticate, searchRentmates);

// Get rentmate profile by ID - requires login
router.get('/profile/:id', authenticate, getRentmateProfileById);

// =====================================================
// PROFILE MANAGEMENT (requires login)
// =====================================================

// Create rentmate profile
router.post('/profile', authenticate, createRentmateProfile);

// Get own rentmate profile
router.get('/my-profile', authenticate, getMyRentmateProfile);

// Update own rentmate profile
router.put('/my-profile', authenticate, updateRentmateProfile);

// Delete/Deactivate rentmate profile
router.delete('/my-profile', authenticate, deleteRentmateProfile);

// Get rentmate stats (for dashboard)
router.get('/stats', authenticate, getRentmateStats);

// =====================================================
// CONNECTION MANAGEMENT (requires login + rentmate profile)
// =====================================================

// Send connection request
router.post('/connections', authenticate, sendConnectionRequest);

// Get my connections
router.get('/connections', authenticate, getMyConnections);

// Respond to connection request (accept/reject)
router.put('/connections/:connectionId', authenticate, respondToConnection);

export default router;
