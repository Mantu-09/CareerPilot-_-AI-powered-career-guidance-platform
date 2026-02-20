import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import UserProfile from '../models/UserProfile.model';
import { logger } from '../utils/logger';

const router = Router();

/**
 * @route   GET /api/v1/profile
 * @desc    Get current user's complete profile
 * @access  Private
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    
    let profile = await UserProfile.findOne({ where: { userId } });
    
    if (!profile) {
      // Return empty profile structure if not exists
      return res.json({
        success: true,
        data: {
          profile: null,
          profileExists: false,
          completionPercentage: 0,
          needsOnboarding: true
        }
      });
    }
    
    res.json({
      success: true,
      data: {
        profile: profile,
        profileExists: true,
        completionPercentage: profile.profileCompletionPercentage,
        needsOnboarding: !profile.onboardingCompleted,
        isComplete: profile.profileCompleted
      }
    });
  } catch (error) {
    logger.error('Error fetching profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
});

/**
 * @route   POST /api/v1/profile
 * @desc    Create or update user profile (full update)
 * @access  Private
 */
router.post('/', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const profileData = req.body;
    
    // Validate required fields
    if (!profileData.firstName || !profileData.lastName) {
      return res.status(400).json({
        success: false,
        message: 'First name and last name are required'
      });
    }
    
    // Convert arrays to JSON strings for storage
    const jsonFields = [
      'targetExams', 'interests', 'strongSubjects', 'weakSubjects', 'favoriteSubjects',
      'preferredCareers', 'dreamCompanies', 'preferredJobLocations', 'examsAppeared',
      'examsPreparing', 'technicalSkills', 'softSkills', 'languagesKnown', 'hobbies',
      'extracurricularActivities', 'achievements', 'certifications', 'guidanceAreas'
    ];
    
    jsonFields.forEach(field => {
      if (profileData[field] && Array.isArray(profileData[field])) {
        profileData[field] = JSON.stringify(profileData[field]);
      }
    });
    
    // Handle bigFiveScores object
    if (profileData.bigFiveScores && typeof profileData.bigFiveScores === 'object') {
      profileData.bigFiveScores = JSON.stringify(profileData.bigFiveScores);
    }
    
    let profile = await UserProfile.findOne({ where: { userId } });
    
    if (profile) {
      // Update existing profile
      await profile.update({
        ...profileData,
        userId
      });
    } else {
      // Create new profile
      profile = await UserProfile.create({
        ...profileData,
        userId,
        country: profileData.country || 'India'
      });
    }
    
    res.json({
      success: true,
      message: 'Profile saved successfully',
      data: {
        profile,
        completionPercentage: profile.profileCompletionPercentage,
        isComplete: profile.profileCompleted
      }
    });
  } catch (error: any) {
    logger.error('Error saving profile:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to save profile'
    });
  }
});

/**
 * @route   PATCH /api/v1/profile
 * @desc    Partial update of user profile
 * @access  Private
 */
router.patch('/', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const updates = req.body;
    
    let profile = await UserProfile.findOne({ where: { userId } });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found. Please create a profile first.'
      });
    }
    
    // Convert arrays to JSON strings
    const jsonFields = [
      'targetExams', 'interests', 'strongSubjects', 'weakSubjects', 'favoriteSubjects',
      'preferredCareers', 'dreamCompanies', 'preferredJobLocations', 'examsAppeared',
      'examsPreparing', 'technicalSkills', 'softSkills', 'languagesKnown', 'hobbies',
      'extracurricularActivities', 'achievements', 'certifications', 'guidanceAreas'
    ];
    
    jsonFields.forEach(field => {
      if (updates[field] && Array.isArray(updates[field])) {
        updates[field] = JSON.stringify(updates[field]);
      }
    });
    
    if (updates.bigFiveScores && typeof updates.bigFiveScores === 'object') {
      updates.bigFiveScores = JSON.stringify(updates.bigFiveScores);
    }
    
    await profile.update(updates);
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        profile,
        completionPercentage: profile.profileCompletionPercentage,
        isComplete: profile.profileCompleted
      }
    });
  } catch (error: any) {
    logger.error('Error updating profile:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update profile'
    });
  }
});

/**
 * @route   POST /api/v1/profile/onboarding/:step
 * @desc    Save onboarding step data
 * @access  Private
 */
router.post('/onboarding/:step', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const step = parseInt(req.params.step);
    const stepData = req.body;
    
    let profile = await UserProfile.findOne({ where: { userId } });
    
    // Map step data based on step number
    const stepMappings: Record<number, string[]> = {
      1: ['firstName', 'lastName', 'dateOfBirth', 'gender', 'city', 'state', 'pincode'],
      2: ['educationLevel', 'currentClass', 'board', 'schoolCollege', 'stream', 'percentage10th', 'percentage12th', 'graduationCgpa', 'graduationField'],
      3: ['strongSubjects', 'weakSubjects', 'favoriteSubjects', 'learningStyle'],
      4: ['careerGoals', 'preferredCareers', 'targetExams', 'examsPreparing'],
      5: ['interests', 'hobbies', 'technicalSkills', 'softSkills', 'extracurricularActivities'],
      6: ['category', 'familyIncomeRange', 'budgetForEducation', 'needScholarship', 'needEducationLoan', 'canRelocate'],
      7: ['guidanceAreas', 'communicationPreference', 'mentorshipNeeded']
    };
    
    // Convert arrays to JSON strings
    const jsonFields = [
      'targetExams', 'interests', 'strongSubjects', 'weakSubjects', 'favoriteSubjects',
      'preferredCareers', 'examsPreparing', 'technicalSkills', 'softSkills', 'hobbies',
      'extracurricularActivities', 'guidanceAreas'
    ];
    
    jsonFields.forEach(field => {
      if (stepData[field] && Array.isArray(stepData[field])) {
        stepData[field] = JSON.stringify(stepData[field]);
      }
    });
    
    // Filter only allowed fields for this step
    const allowedFields = stepMappings[step] || [];
    const filteredData: Record<string, any> = {};
    allowedFields.forEach(field => {
      if (stepData[field] !== undefined) {
        filteredData[field] = stepData[field];
      }
    });
    
    // Update onboarding progress
    filteredData.onboardingStep = step;
    if (step >= 7) {
      filteredData.onboardingCompleted = true;
    }
    
    if (profile) {
      await profile.update(filteredData);
    } else {
      profile = await UserProfile.create({
        userId,
        firstName: stepData.firstName || '',
        lastName: stepData.lastName || '',
        country: 'India',
        ...filteredData
      });
    }
    
    res.json({
      success: true,
      message: `Step ${step} saved successfully`,
      data: {
        profile,
        currentStep: step,
        completionPercentage: profile.profileCompletionPercentage,
        onboardingCompleted: profile.onboardingCompleted
      }
    });
  } catch (error: any) {
    logger.error('Error saving onboarding step:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to save onboarding data'
    });
  }
});

/**
 * @route   GET /api/v1/profile/completion-status
 * @desc    Get profile completion status for prompting user
 * @access  Private
 */
router.get('/completion-status', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    
    const profile = await UserProfile.findOne({ where: { userId } });
    
    if (!profile) {
      return res.json({
        success: true,
        data: {
          hasProfile: false,
          completionPercentage: 0,
          onboardingCompleted: false,
          currentStep: 0,
          missingFields: ['all'],
          canAccessAIGuidance: false,
          message: 'Complete your profile to get personalized AI guidance'
        }
      });
    }
    
    // Determine missing important fields
    const missingFields: string[] = [];
    if (!profile.educationLevel && !profile.currentClass) missingFields.push('education');
    if (!profile.strongSubjects) missingFields.push('academic_strengths');
    if (!profile.careerGoals) missingFields.push('career_goals');
    if (!profile.interests) missingFields.push('interests');
    if (!profile.guidanceAreas) missingFields.push('guidance_preferences');
    
    res.json({
      success: true,
      data: {
        hasProfile: true,
        completionPercentage: profile.profileCompletionPercentage,
        onboardingCompleted: profile.onboardingCompleted,
        currentStep: profile.onboardingStep,
        profileCompleted: profile.profileCompleted,
        missingFields,
        canAccessAIGuidance: profile.profileCompletionPercentage >= 40,
        message: profile.profileCompleted 
          ? 'Your profile is complete! You can get personalized AI guidance.'
          : `Complete ${missingFields[0] || 'more fields'} to improve your AI guidance experience.`
      }
    });
  } catch (error) {
    logger.error('Error fetching completion status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch completion status'
    });
  }
});

/**
 * @route   GET /api/v1/profile/ai-context
 * @desc    Get profile data formatted for AI/RAG context
 * @access  Private
 */
router.get('/ai-context', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    
    const profile = await UserProfile.findOne({ where: { userId } });
    
    if (!profile) {
      return res.json({
        success: true,
        data: {
          hasContext: false,
          context: null,
          message: 'No profile data available for AI context'
        }
      });
    }
    
    // Build AI context object
    const aiContext = profile.getAIContext();
    
    res.json({
      success: true,
      data: {
        hasContext: true,
        context: aiContext,
        completionPercentage: profile.profileCompletionPercentage
      }
    });
  } catch (error) {
    logger.error('Error fetching AI context:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch AI context'
    });
  }
});

/**
 * @route   POST /api/v1/profile/assessment-result
 * @desc    Update profile with assessment results
 * @access  Private
 */
router.post('/assessment-result', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { assessmentType, results } = req.body;
    
    let profile = await UserProfile.findOne({ where: { userId } });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }
    
    const updates: Record<string, any> = {};
    
    switch (assessmentType) {
      case 'big_five':
        updates.bigFiveScores = JSON.stringify(results.scores);
        break;
      case 'holland_code':
        updates.hollandCode = results.code;
        break;
      case 'personality':
        updates.personalityType = results.type;
        break;
      case 'aptitude':
        // Store in relevant skill fields
        if (results.strengths) {
          updates.strongSubjects = JSON.stringify(results.strengths);
        }
        if (results.weaknesses) {
          updates.weakSubjects = JSON.stringify(results.weaknesses);
        }
        break;
    }
    
    await profile.update(updates);
    
    res.json({
      success: true,
      message: 'Assessment results saved to profile',
      data: {
        profile,
        completionPercentage: profile.profileCompletionPercentage
      }
    });
  } catch (error: any) {
    logger.error('Error saving assessment result:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to save assessment result'
    });
  }
});

export default router;
