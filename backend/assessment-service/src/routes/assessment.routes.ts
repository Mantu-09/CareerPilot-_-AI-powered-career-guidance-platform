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

import { Router, Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import {
  getAssessmentQuestions,
  startAssessment,
  saveProgress,
  submitAssessment,
  getResults,
  getProgress
} from '../controllers/assessment.controller';

const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return res.status(500).json({ success: false, message: 'Server configuration error' });
  }

  try {
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, jwtSecret) as JwtPayload & { userId?: string; id?: string };
    const userId = decoded.userId || decoded.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Invalid token payload' });
    }

    const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
    const sessionResponse = await fetch(`${authServiceUrl}/api/v1/auth/session-status`, {
      headers: {
        Authorization: authHeader,
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!sessionResponse.ok) {
      return res.status(401).json({ success: false, message: 'Session is no longer valid' });
    }

    (req as any).user = { id: userId };
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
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
