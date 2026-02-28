import { Router } from 'express';
import multer from 'multer';
import {
  register,
  login,
  refreshToken,
  getProfile,
  logout,
  googleSignIn,
  submitTeacherApplication,
  submitCounselorApplication,
  submitPGOwnerApplication,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { registerSchema, loginSchema } from '../validators/auth.validators';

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
