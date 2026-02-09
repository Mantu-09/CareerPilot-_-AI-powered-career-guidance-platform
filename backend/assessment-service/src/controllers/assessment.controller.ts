/**
 * Assessment Controller
 * 
 * Handles all assessment-related operations:
 * - Fetching questions
 * - Submitting responses
 * - Calculating scores
 * - Retrieving results
 * - Tracking progress
 * 
 * @fileoverview Controller for assessment operations
 * @author CareerPilot Development Team
 * @version 1.0.0
 * @created 2025-11-13
 */

import { Request, Response, NextFunction } from 'express';
import AssessmentAttempt, { AssessmentType, AssessmentStatus } from '../models/AssessmentAttempt.model';
import AssessmentResult from '../models/AssessmentResult.model';
import { logger } from '../utils/logger';

// Import question data
import { bigFiveQuestions, bigFiveInterpretation, calculateBigFiveScore, interpretBigFiveScore } from '../data/bigFiveQuestions';
import { hollandCodeQuestions, hollandCareerMapping, calculateHollandScores, getHollandCode, interpretHollandCode } from '../data/hollandCodeQuestions';
import { allAptitudeQuestions, calculateAptitudeScores, getAptitudeCareerRecommendations } from '../data/aptitudeQuestions';

/**
 * Get questions for a specific assessment type
 * GET /api/v1/assessment/questions/:type
 */
export const getAssessmentQuestions = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { type } = req.params;
    const userId = (req as any).user?.id; // From auth middleware
    
    // Validate assessment type
    if (!Object.values(AssessmentType).includes(type as AssessmentType)) {
      res.status(400).json({
        success: false,
        message: 'Invalid assessment type. Must be: bigfive, holland, or aptitude'
      });
      return;
    }
    
    const assessmentType = type as AssessmentType;
    let questions: any[] = [];
    let totalQuestions = 0;
    
    // Get appropriate questions based on type
    switch (assessmentType) {
      case AssessmentType.BIG_FIVE:
        questions = bigFiveQuestions.map(q => ({
          id: q.id,
          question: q.text,
          trait: q.trait
          // Don't send 'reverse' flag to frontend
        }));
        totalQuestions = bigFiveQuestions.length;
        break;
        
      case AssessmentType.HOLLAND_CODE:
        questions = hollandCodeQuestions.map(q => ({
          id: q.id,
          question: q.question,
          category: q.category
          // Don't send 'type' to avoid revealing scoring
        }));
        totalQuestions = hollandCodeQuestions.length;
        break;
        
      case AssessmentType.APTITUDE:
        questions = allAptitudeQuestions.map(q => ({
          id: q.id,
          type: q.type,
          difficulty: q.difficulty,
          question: q.question,
          options: q.options,
          timeLimit: q.timeLimit
          // Don't send correctAnswer or explanation yet
        }));
        totalQuestions = allAptitudeQuestions.length;
        break;
    }
    
    // Check if user has an existing attempt
    let existingAttempt = null;
    if (userId) {
      existingAttempt = await AssessmentAttempt.findOne({
        userId,
        assessmentType,
        status: { $in: [AssessmentStatus.STARTED, AssessmentStatus.IN_PROGRESS] }
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        assessmentType,
        questions,
        totalQuestions,
        instructions: getInstructions(assessmentType),
        estimatedTime: getEstimatedTime(assessmentType),
        existingAttempt: existingAttempt ? {
          attemptId: existingAttempt._id,
          answeredQuestions: existingAttempt.answeredQuestions,
          progressPercentage: existingAttempt.progressPercentage,
          timeSpent: existingAttempt.timeSpentSeconds,
          responses: Object.fromEntries(existingAttempt.responses)
        } : null
      }
    });
    
    logger.info(`Questions fetched for ${assessmentType}`, {
      userId,
      questionCount: questions.length
    });
    
  } catch (error: any) {
    logger.error('Error fetching assessment questions:', error);
    next(error);
  }
};

/**
 * Start a new assessment attempt
 * POST /api/v1/assessment/start
 */
export const startAssessment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { assessmentType } = req.body;
    const userId = (req as any).user?.id;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
      return;
    }
    
    // Validate assessment type
    if (!Object.values(AssessmentType).includes(assessmentType as AssessmentType)) {
      res.status(400).json({
        success: false,
        message: 'Invalid assessment type'
      });
      return;
    }
    
    // Check if there's an incomplete attempt
    const existingAttempt = await AssessmentAttempt.findOne({
      userId,
      assessmentType,
      status: { $in: [AssessmentStatus.STARTED, AssessmentStatus.IN_PROGRESS] }
    });
    
    if (existingAttempt) {
      res.status(200).json({
        success: true,
        message: 'Resuming existing attempt',
        data: {
          attemptId: existingAttempt._id,
          assessmentType: existingAttempt.assessmentType,
          progress: existingAttempt.progressPercentage,
          responses: Object.fromEntries(existingAttempt.responses)
        }
      });
      return;
    }
    
    // Get question count
    let totalQuestions = 0;
    switch (assessmentType) {
      case AssessmentType.BIG_FIVE:
        totalQuestions = bigFiveQuestions.length;
        break;
      case AssessmentType.HOLLAND_CODE:
        totalQuestions = hollandCodeQuestions.length;
        break;
      case AssessmentType.APTITUDE:
        totalQuestions = allAptitudeQuestions.length;
        break;
    }
    
    // Create new attempt
    const attempt = new AssessmentAttempt({
      userId,
      assessmentType,
      totalQuestions,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      deviceType: getDeviceType(req.headers['user-agent'] || '')
    });
    
    await attempt.save();
    
    res.status(201).json({
      success: true,
      message: 'Assessment started successfully',
      data: {
        attemptId: attempt._id,
        assessmentType: attempt.assessmentType,
        totalQuestions: attempt.totalQuestions,
        startedAt: attempt.startedAt
      }
    });
    
    logger.info('Assessment started', {
      userId,
      assessmentType,
      attemptId: attempt._id
    });
    
  } catch (error: any) {
    logger.error('Error starting assessment:', error);
    next(error);
  }
};

/**
 * Save assessment responses (can be partial)
 * POST /api/v1/assessment/save-progress
 */
export const saveProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { attemptId, responses, timeSpent } = req.body;
    const userId = (req as any).user?.id;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
      return;
    }
    
    // Find attempt
    const attempt = await AssessmentAttempt.findOne({
      _id: attemptId,
      userId
    });
    
    if (!attempt) {
      res.status(404).json({
        success: false,
        message: 'Assessment attempt not found'
      });
      return;
    }
    
    // Update responses
    if (responses && typeof responses === 'object') {
      Object.entries(responses).forEach(([questionId, answer]) => {
        // Use direct Map manipulation instead of instance method
        (attempt.responses as Map<string, number>).set(questionId, answer as number);
        attempt.answeredQuestions = attempt.responses.size;
        if (attempt.status === 'started') {
          attempt.status = AssessmentStatus.IN_PROGRESS;
        }
      });
    }
    
    // Update time spent
    if (timeSpent) {
      attempt.timeSpentSeconds = timeSpent;
    }
    
    await attempt.save();
    
    res.status(200).json({
      success: true,
      message: 'Progress saved successfully',
      data: {
        attemptId: attempt._id,
        answeredQuestions: attempt.answeredQuestions,
        progressPercentage: attempt.progressPercentage,
        timeSpent: attempt.timeSpentSeconds
      }
    });
    
    logger.info('Assessment progress saved', {
      userId,
      attemptId,
      progress: attempt.progressPercentage
    });
    
  } catch (error: any) {
    logger.error('Error saving progress:', error);
    next(error);
  }
};

/**
 * Submit complete assessment and calculate scores
 * POST /api/v1/assessment/submit
 */
export const submitAssessment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { attemptId, responses, timeSpent } = req.body;
    const userId = (req as any).user?.id;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
      return;
    }
    
    // Find attempt
    const attempt = await AssessmentAttempt.findOne({
      _id: attemptId,
      userId
    });
    
    if (!attempt) {
      res.status(404).json({
        success: false,
        message: 'Assessment attempt not found'
      });
      return;
    }
    
    // Update final responses
    if (responses && typeof responses === 'object') {
      Object.entries(responses).forEach(([questionId, answer]) => {
        // Use direct Map manipulation instead of instance method
        (attempt.responses as Map<string, number>).set(questionId, answer as number);
        attempt.answeredQuestions = attempt.responses.size;
      });
    }
    
    // Update time spent
    if (timeSpent) {
      attempt.timeSpentSeconds = timeSpent;
    }
    
    // Convert Map to plain object for scoring
    const responsesObj: Record<string, number> = Object.fromEntries(attempt.responses);
    
    // Calculate scores based on assessment type
    let rawScores: any = {};
    
    switch (attempt.assessmentType) {
      case AssessmentType.BIG_FIVE:
        rawScores = calculateBigFiveScore(responsesObj);
        break;
        
      case AssessmentType.HOLLAND_CODE:
        rawScores = calculateHollandScores(responsesObj);
        break;
        
      case AssessmentType.APTITUDE:
        rawScores = calculateAptitudeScores(responsesObj);
        break;
    }
    
    // Mark attempt as completed
    attempt.status = AssessmentStatus.COMPLETED;
    attempt.completedAt = new Date();
    attempt.rawScores = rawScores;
    attempt.isScored = true;
    await attempt.save();
    
    // Update or create assessment result
    await updateAssessmentResult(userId, attempt.assessmentType, attempt._id.toString(), rawScores);
    
    res.status(200).json({
      success: true,
      message: 'Assessment submitted successfully',
      data: {
        attemptId: attempt._id,
        assessmentType: attempt.assessmentType,
        scores: rawScores,
        completedAt: attempt.completedAt,
        timeSpent: attempt.timeSpentSeconds
      }
    });
    
    logger.info('Assessment submitted', {
      userId,
      assessmentType: attempt.assessmentType,
      attemptId: attempt._id
    });
    
  } catch (error: any) {
    logger.error('Error submitting assessment:', error);
    next(error);
  }
};

/**
 * Get user's assessment results
 * GET /api/v1/assessment/results
 */
export const getResults = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
      return;
    }
    
    const result = await AssessmentResult.findOne({ userId });
    
    if (!result) {
      res.status(404).json({
        success: false,
        message: 'No results found. Please complete assessments first.'
      });
      return;
    }
    
    // Record access
    result.accessCount = (result.accessCount || 0) + 1;
    result.lastAccessedAt = new Date();
    await result.save();
    
    res.status(200).json({
      success: true,
      data: result
    });
    
    logger.info('Results fetched', { userId });
    
  } catch (error: any) {
    logger.error('Error fetching results:', error);
    next(error);
  }
};

/**
 * Get assessment progress for user
 * GET /api/v1/assessment/progress
 */
export const getProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
      return;
    }
    
    // Get all completed attempts
    const completedAttempts = await AssessmentAttempt.find({
      userId,
      status: AssessmentStatus.COMPLETED
    }).select('assessmentType completedAt timeSpentSeconds');
    
    // Get in-progress attempts
    const inProgressAttempts = await AssessmentAttempt.find({
      userId,
      status: { $in: [AssessmentStatus.STARTED, AssessmentStatus.IN_PROGRESS] }
    }).select('assessmentType progressPercentage answeredQuestions totalQuestions timeSpentSeconds');
    
    // Check completion status
    const completedTypes = completedAttempts.map(a => a.assessmentType);
    const progress = {
      bigFive: completedTypes.includes(AssessmentType.BIG_FIVE),
      holland: completedTypes.includes(AssessmentType.HOLLAND_CODE),
      aptitude: completedTypes.includes(AssessmentType.APTITUDE)
    };
    
    const totalProgress = (
      (progress.bigFive ? 1 : 0) +
      (progress.holland ? 1 : 0) +
      (progress.aptitude ? 1 : 0)
    ) / 3 * 100;
    
    res.status(200).json({
      success: true,
      data: {
        overallProgress: Math.round(totalProgress),
        completed: progress,
        completedAssessments: completedAttempts.map(a => ({
          type: a.assessmentType,
          completedAt: a.completedAt,
          timeSpent: a.timeSpentSeconds
        })),
        inProgress: inProgressAttempts.map(a => ({
          type: a.assessmentType,
          progress: a.progressPercentage,
          answeredQuestions: a.answeredQuestions,
          totalQuestions: a.totalQuestions,
          timeSpent: a.timeSpentSeconds
        }))
      }
    });
    
  } catch (error: any) {
    logger.error('Error fetching progress:', error);
    next(error);
  }
};

/**
 * Helper function to update assessment results
 */
async function updateAssessmentResult(
  userId: string,
  assessmentType: AssessmentType,
  attemptId: string,
  scores: any
): Promise<void> {
  let result = await AssessmentResult.findOne({ userId });
  
  if (!result) {
    result = new AssessmentResult({ userId });
  }
  
  // Update specific assessment scores
  switch (assessmentType) {
    case AssessmentType.BIG_FIVE:
      result.bigFiveAttemptId = attemptId;
      result.bigFiveScores = scores;
      result.bigFiveInterpretation = interpretBigFiveScore(scores);
      break;
      
    case AssessmentType.HOLLAND_CODE:
      result.hollandAttemptId = attemptId;
      result.hollandScores = scores;
      result.hollandCode = getHollandCode(scores);
      break;
      
    case AssessmentType.APTITUDE:
      result.aptitudeAttemptId = attemptId;
      result.aptitudeScores = scores;
      break;
  }
  
  // If all three assessments are complete, generate career recommendations
  if (result.bigFiveScores && result.hollandScores && result.aptitudeScores) {
    result.careerRecommendations = await generateCareerRecommendations(
      result.bigFiveScores,
      result.hollandCode!,
      result.aptitudeScores
    );
    
    // Set strengths and weaknesses
    result.strengthsWeaknesses = analyzeStrengthsWeaknesses(
      result.bigFiveScores,
      result.aptitudeScores
    );
  }
  
  await result.save();
}

/**
 * Helper: Generate career recommendations (simplified version)
 * In production, this will use AI/ML service
 */
async function generateCareerRecommendations(
  bigFive: any,
  hollandCode: string,
  aptitude: any
): Promise<any[]> {
  // This is a simplified rule-based system
  // Will be replaced with AI/ML recommendations later
  
  const recommendations: any[] = [];
  
  // Get Holland-based careers
  const hollandInterpretation = interpretHollandCode(hollandCode);
  const careers = hollandInterpretation.careerSuggestions.slice(0, 10);
  
  // Get aptitude-based careers
  const aptitudeRecs = getAptitudeCareerRecommendations(aptitude);
  
  // Combine and score
  const allCareers = [...new Set([...careers, ...aptitudeRecs.careerPaths])];
  
  allCareers.slice(0, 10).forEach((career, index) => {
    recommendations.push({
      careerName: career,
      matchPercentage: 85 - (index * 5), // Temporary scoring
      description: `${career} is an excellent match based on your assessment results.`,
      requiredEducation: ['Bachelor\'s Degree', 'Relevant Skills'],
      averageSalary: {
        min: 300000,
        max: 1200000,
        currency: 'INR'
      },
      growthProspects: 'high',
      personalityFit: 80,
      interestFit: 85,
      aptitudeFit: 80,
      recommendedColleges: [],
      recommendedCourses: []
    });
  });
  
  return recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage);
}

/**
 * Helper: Analyze strengths and weaknesses
 */
function analyzeStrengthsWeaknesses(bigFive: any, aptitude: any): any {
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const developmentAreas: string[] = [];
  
  // Analyze Big Five
  if (bigFive.openness >= 35) strengths.push('Creative and open to new experiences');
  if (bigFive.conscientiousness >= 35) strengths.push('Organized and reliable');
  if (bigFive.extraversion >= 35) strengths.push('Outgoing and energetic');
  
  if (bigFive.neuroticism >= 35) weaknesses.push('May experience stress under pressure');
  
  // Analyze Aptitude
  if (aptitude.quantitative.percentage >= 70) {
    strengths.push('Strong mathematical abilities');
  } else if (aptitude.quantitative.percentage < 50) {
    developmentAreas.push('Improve quantitative skills');
  }
  
  if (aptitude.logical.percentage >= 70) {
    strengths.push('Excellent analytical thinking');
  } else if (aptitude.logical.percentage < 50) {
    developmentAreas.push('Practice logical reasoning');
  }
  
  return { strengths, weaknesses, developmentAreas };
}

/**
 * Helper functions
 */
function getInstructions(type: AssessmentType): string {
  switch (type) {
    case AssessmentType.BIG_FIVE:
      return 'Rate each statement based on how well it describes you. Be honest - there are no right or wrong answers.';
    case AssessmentType.HOLLAND_CODE:
      return 'Rate how much you would enjoy each activity. Your genuine interests matter most.';
    case AssessmentType.APTITUDE:
      return 'Answer each question to the best of your ability. Some questions are timed.';
    default:
      return '';
  }
}

function getEstimatedTime(type: AssessmentType): number {
  switch (type) {
    case AssessmentType.BIG_FIVE:
      return 15; // minutes
    case AssessmentType.HOLLAND_CODE:
      return 20;
    case AssessmentType.APTITUDE:
      return 50;
    default:
      return 0;
  }
}

function getDeviceType(userAgent: string): string {
  if (/mobile/i.test(userAgent)) return 'mobile';
  if (/tablet/i.test(userAgent)) return 'tablet';
  return 'desktop';
}
