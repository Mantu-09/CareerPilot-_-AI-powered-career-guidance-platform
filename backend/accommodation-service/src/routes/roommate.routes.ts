import { Router } from 'express';
import roommateController from '../controllers/roommate.controller';

const router = Router();

// ============================================
// RentMate - Smart Roommate Matching Routes
// ============================================

/**
 * @route   POST /api/roommates/profile
 * @desc    Create or update roommate profile
 * @access  Private
 */
router.post('/profile', roommateController.createOrUpdateProfile);

/**
 * @route   GET /api/roommates/profile/me
 * @desc    Get current user's roommate profile
 * @access  Private
 */
router.get('/profile/me', roommateController.getMyProfile);

/**
 * @route   GET /api/roommates/profile/:id
 * @desc    Get roommate profile by ID (with privacy filters)
 * @access  Private
 */
router.get('/profile/:id', roommateController.getProfileById);

/**
 * @route   GET /api/roommates/matches/find
 * @desc    Find compatible roommates based on profile
 * @access  Private
 */
router.get('/matches/find', roommateController.findMatches);

/**
 * @route   POST /api/roommates/matches/action
 * @desc    Like, super-like, pass, or block a profile
 * @access  Private
 */
router.post('/matches/action', roommateController.likeOrPass);

/**
 * @route   GET /api/roommates/matches
 * @desc    Get my matches (mutual likes, pending, connected)
 * @access  Private
 */
router.get('/matches', roommateController.getMyMatches);

/**
 * @route   POST /api/roommates/matches/:match_id/share-contact
 * @desc    Share contact details with a mutual match
 * @access  Private
 */
router.post('/matches/:match_id/share-contact', roommateController.shareContact);

/**
 * @route   POST /api/roommates/profile/:profile_id/report
 * @desc    Report a profile for inappropriate behavior
 * @access  Private
 */
router.post('/profile/:profile_id/report', roommateController.reportProfile);

/**
 * @route   PATCH /api/roommates/privacy
 * @desc    Update privacy settings
 * @access  Private
 */
router.patch('/privacy', roommateController.updatePrivacySettings);

/**
 * @route   POST /api/roommates/toggle-active
 * @desc    Toggle profile visibility (active/inactive)
 * @access  Private
 */
router.post('/toggle-active', roommateController.toggleActiveStatus);

export default router;
