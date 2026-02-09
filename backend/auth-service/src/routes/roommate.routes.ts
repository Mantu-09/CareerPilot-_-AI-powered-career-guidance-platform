import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  checkRoommateProfile,
  createRoommateProfile,
  getMyRoommateProfile,
  updateRoommateProfile,
  searchRoommates,
  getRoommateProfileById,
  swipeAction,
  getMyMatches,
  deleteRoommateProfile,
  getRoommateStats,
} from '../controllers/roommate.controller';

const router = Router();

// =====================================================
// PROFILE CHECK & SEARCH (requires login)
// =====================================================

// Check if user has roommate profile (for gateway)
router.get('/check', authenticate, checkRoommateProfile);

// Search roommates - requires login
router.get('/search', authenticate, searchRoommates);

// Get roommate profile by ID - requires login
router.get('/profile/:id', authenticate, getRoommateProfileById);

// =====================================================
// PROFILE MANAGEMENT (requires login)
// =====================================================

// Create roommate profile
router.post('/profile', authenticate, createRoommateProfile);

// Get own roommate profile
router.get('/my-profile', authenticate, getMyRoommateProfile);

// Update own roommate profile
router.put('/my-profile', authenticate, updateRoommateProfile);

// Delete/Deactivate roommate profile
router.delete('/my-profile', authenticate, deleteRoommateProfile);

// Get roommate stats (for dashboard)
router.get('/stats', authenticate, getRoommateStats);

// =====================================================
// MATCHING ACTIONS (requires login + roommate profile)
// =====================================================

// Like/Pass/Super-like action (swipe)
router.post('/swipe', authenticate, swipeAction);

// Get my matches
router.get('/matches', authenticate, getMyMatches);

export default router;
