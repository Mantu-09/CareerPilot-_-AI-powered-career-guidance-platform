import { Router } from 'express';
import multer from 'multer';
import {
  register,
  login,
  refreshToken,
  getProfile,
  logout,
  googleSignIn,
  forgotPassword,
  resetPassword,
  getSessionStatus,
  submitTeacherApplication,
  submitCounselorApplication,
  submitPGOwnerApplication,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from '../validators/auth.validators';

const router = Router();

// Configure multer for multipart/form-data parsing
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post('/register', validateRequest(registerSchema), register);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', validateRequest(loginSchema), login);

/**
 * @route   POST /api/v1/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh-token', refreshToken);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Start password reset workflow
 * @access  Public
 */
router.post('/forgot-password', validateRequest(forgotPasswordSchema), forgotPassword);

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Complete password reset with token
 * @access  Public
 */
router.post('/reset-password', validateRequest(resetPasswordSchema), resetPassword);

/**
 * @route   POST /api/v1/auth/google
 * @desc    Sign in or register with Google (Firebase ID token)
 * @access  Public
 */
router.post('/google', googleSignIn);

/**
 * @route   GET /api/v1/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', authenticate, getProfile);

/**
 * @route   GET /api/v1/auth/session-status
 * @desc    Validate that the current session is still active
 * @access  Private
 */
router.get('/session-status', authenticate, getSessionStatus);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', authenticate, logout);

/**
 * @route   POST /api/v1/auth/teacher-application
 * @desc    Submit teacher application for verification
 * @access  Private (Teacher role only)
 */
router.post('/teacher-application', authenticate, upload.any(), submitTeacherApplication);

/**
 * @route   POST /api/v1/auth/counselor-application
 * @desc    Submit counselor application for verification
 * @access  Private (Counselor role only)
 */
router.post('/counselor-application', authenticate, upload.any(), submitCounselorApplication);

/**
 * @route   POST /api/v1/auth/pg-owner-application
 * @desc    Submit PG owner application for verification
 * @access  Private (PG Owner role only)
 */
router.post('/pg-owner-application', authenticate, upload.any(), submitPGOwnerApplication);

export default router;
