/**
 * Assessment Routes
 * 
 * Defines all API endpoints for the assessment service.
 * 
 * API Endpoints:
 * - GET  /api/v1/assessment/questions/:type - Get assessment questions
 * - POST /api/v1/assessment/start - Start new assessment
 * - POST /api/v1/assessment/save-progress - Save partial progress
 * - POST /api/v1/assessment/submit - Submit completed assessment
 * - GET  /api/v1/assessment/results - Get user's results
 * - GET  /api/v1/assessment/progress - Get completion progress
 * 
 * @fileoverview Assessment API routes
 * @author CareerPilot Development Team
 * @version 1.0.0
 * @created 2025-11-13
 */

import { Router } from 'express';
import {
  getAssessmentQuestions,
  startAssessment,
  saveProgress,
  submitAssessment,
  getResults,
  getProgress
} from '../controllers/assessment.controller';

// Import auth middleware from auth-service (will be created)
// For now, we'll create a placeholder
const authenticateToken = (req: any, res: any, next: any) => {
  // TODO: Implement proper JWT authentication
  // For now, extract user from header or use test user
  const userId = req.headers['x-user-id'] || 'test-user-123';
  req.user = { id: userId };
  next();
};

const router = Router();

/**
 * @route   GET /api/v1/assessment/questions/:type
 * @desc    Get questions for a specific assessment type
 * @access  Public (can be accessed without login for preview)
 * @param   type - Assessment type (bigfive, holland, aptitude)
 */
router.get('/questions/:type', getAssessmentQuestions);

/**
 * @route   POST /api/v1/assessment/start
 * @desc    Start a new assessment attempt
 * @access  Private (requires authentication)
 * @body    { assessmentType: string }
 */
router.post('/start', authenticateToken, startAssessment);

/**
 * @route   POST /api/v1/assessment/save-progress
 * @desc    Save partial assessment progress
 * @access  Private
 * @body    { attemptId: string, responses: {}, timeSpent: number }
 */
router.post('/save-progress', authenticateToken, saveProgress);

/**
 * @route   POST /api/v1/assessment/submit
 * @desc    Submit completed assessment and get scores
 * @access  Private
 * @body    { attemptId: string, responses: {}, timeSpent: number }
 */
router.post('/submit', authenticateToken, submitAssessment);

/**
 * @route   GET /api/v1/assessment/results
 * @desc    Get user's complete assessment results
 * @access  Private
 */
router.get('/results', authenticateToken, getResults);

/**
 * @route   GET /api/v1/assessment/progress
 * @desc    Get user's assessment completion progress
 * @access  Private
 */
router.get('/progress', authenticateToken, getProgress);

/**
 * Health check endpoint
 * @route   GET /api/v1/assessment/health
 * @desc    Check if assessment service is running
 * @access  Public
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Assessment service is healthy',
    timestamp: new Date().toISOString(),
    service: 'assessment-service',
    version: '1.0.0'
  });
});

export default router;
