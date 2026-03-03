import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { User } from '../models';
import RoommateProfile, { 
  RoommateGender,
  RoommateOccupation,
  SleepSchedule,
  FoodPreference,
  SmokingPreference,
  DrinkingPreference,
  PersonalityType,
  PrivacyLevel,
  LookingForGender,
  StayDuration
} from '../models/RoommateProfile.model';
import RoommateMatch, { MatchStatus, UserAction } from '../models/RoommateMatch.model';
import { logger } from '../utils/logger';

// Check if user has a roommate profile
export const checkRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    const profile = await RoommateProfile.findOne({
      where: { userId },
      attributes: ['id', 'displayName', 'isActivelySearching', 'isVerified', 'profilePhotoUrl', 'isProfileComplete', 'createdAt'],
    });

    return res.json({
      success: true,
      hasProfile: !!profile,
      profile: profile || null,
    });
  } catch (error) {
    logger.error('Error checking roommate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to check roommate profile',
    });
  }
};

// Create roommate profile
export const createRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    // Check if profile already exists
    const existingProfile = await RoommateProfile.findOne({ where: { userId } });
    if (existingProfile) {
      return res.status(400).json({
        success: false,
        message: 'Roommate profile already exists',
      });
    }

    // Get user data
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const {
      displayName,
      age,
      gender,
      occupation,
      institutionOrCompany,
      preferredCities,
      preferredLocalities,
      preferredCity,
      preferredLocality,
      budgetMin,
      budgetMax,
      moveInDate,
      stayDuration,
      sleepSchedule,
      wakeUpTime,
      sleepTime,
      workFromHome,
      cleanlinessLevel,
      noiseTolerance,
      guestFrequency,
      partyHabits,
      foodPreference,
      cookingFrequency,
      sharedGroceries,
      smoking,
      drinking,
      hasPets,
      petType,
      petFriendly,
      personalityType,
      socialLevel,
      studyMusic,
      commonAreaUsage,
      acPreference,
      roomTemperature,
      lookingForGender,
      bio,
      interests,
      languages,
      profilePhotoUrl,
      showInstitution,
      showExactLocation,
      anonymousUntilMatch,
      privacyLevel,
      showPhotoTo,
      showContactTo,
    } = req.body;

    // Validate required fields
    if (!displayName || !age || !gender || !occupation || !budgetMin || !budgetMax) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: displayName, age, gender, occupation, budgetMin, budgetMax',
      });
    }

    // Create profile
    const profile = await RoommateProfile.create({
      userId,
      displayName,
      age: parseInt(age),
      gender: gender as RoommateGender,
      occupation: occupation as RoommateOccupation,
      institutionOrCompany,
      preferredCities: preferredCities || [],
      preferredLocalities: preferredLocalities || [],
      preferredCity,
      preferredLocality,
      budgetMin: parseInt(budgetMin),
      budgetMax: parseInt(budgetMax),
      moveInDate: moveInDate ? new Date(moveInDate) : undefined,
      stayDuration: stayDuration as StayDuration || StayDuration.FLEXIBLE,
      sleepSchedule: sleepSchedule as SleepSchedule || SleepSchedule.FLEXIBLE,
      wakeUpTime,
      sleepTime,
      workFromHome: workFromHome || false,
      cleanlinessLevel: Math.min(5, Math.max(1, parseInt(cleanlinessLevel) || 3)),
      noiseTolerance: Math.min(5, Math.max(1, parseInt(noiseTolerance) || 3)),
      guestFrequency: guestFrequency || 'sometimes',
      partyHabits: partyHabits || 'occasionally',
      foodPreference: foodPreference as FoodPreference || FoodPreference.NO_PREFERENCE,
      cookingFrequency: cookingFrequency || 'few_times_week',
      sharedGroceries: sharedGroceries || false,
      smoking: smoking as SmokingPreference || SmokingPreference.NEVER,
      drinking: drinking as DrinkingPreference || DrinkingPreference.SOCIALLY,
      hasPets: hasPets || false,
      petType,
      petFriendly: petFriendly !== false,
      personalityType: personalityType as PersonalityType || PersonalityType.AMBIVERT,
      socialLevel: Math.min(5, Math.max(1, parseInt(socialLevel) || 3)),
      studyMusic: studyMusic || false,
      commonAreaUsage: commonAreaUsage || 'moderate',
      acPreference: acPreference || false,
      roomTemperature: roomTemperature || 'moderate',
      lookingForGender: lookingForGender as LookingForGender || LookingForGender.ANY,
      bio,
      interests: interests || [],
      languages: languages || ['English', 'Hindi'],
      profilePhotoUrl,
      showInstitution: showInstitution !== false,
      showExactLocation: showExactLocation || false,
      anonymousUntilMatch: anonymousUntilMatch || false,
      privacyLevel: privacyLevel as PrivacyLevel || PrivacyLevel.PUBLIC,
      showPhotoTo: showPhotoTo || 'everyone',
      showContactTo: showContactTo || 'matches_only',
      isActivelySearching: true,
      isProfileComplete: true,
    });

    logger.info(`Roommate profile created for user ${userId}`);

    return res.status(201).json({
      success: true,
      message: 'Roommate profile created successfully! You can now find your perfect roommate.',
      profile,
    });
  } catch (error) {
    logger.error('Error creating roommate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create roommate profile',
    });
  }
};

// Get own roommate profile
export const getMyRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const profile = await RoommateProfile.findOne({
      where: { userId },
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Roommate profile not found. Please create one to start finding roommates.',
      });
    }

    // Update last active
    await profile.update({ lastActive: new Date() });

    return res.json({
      success: true,
      profile,
    });
  } catch (error) {
    logger.error('Error fetching roommate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch roommate profile',
    });
  }
};

// Update roommate profile
export const updateRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const profile = await RoommateProfile.findOne({ where: { userId } });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Roommate profile not found',
      });
    }

    const allowedFields = [
      'displayName', 'age', 'gender', 'occupation', 'institutionOrCompany',
      'preferredCities', 'preferredLocalities', 'preferredCity', 'preferredLocality',
      'budgetMin', 'budgetMax', 'moveInDate', 'stayDuration', 'sleepSchedule',
      'wakeUpTime', 'sleepTime', 'workFromHome', 'cleanlinessLevel', 'noiseTolerance',
      'guestFrequency', 'partyHabits', 'foodPreference', 'cookingFrequency',
      'sharedGroceries', 'smoking', 'drinking', 'hasPets', 'petType', 'petFriendly',
      'personalityType', 'socialLevel', 'studyMusic', 'commonAreaUsage',
      'acPreference', 'roomTemperature', 'lookingForGender', 'bio', 'interests',
      'languages', 'profilePhotoUrl', 'photos', 'privacyLevel', 'showPhotoTo',
      'showContactTo', 'showInstitution', 'showExactLocation', 'anonymousUntilMatch',
      'isActivelySearching', 'matchScoreThreshold'
    ];

    const updates: any = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    await profile.update(updates);

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      profile,
    });
  } catch (error) {
    logger.error('Error updating roommate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update roommate profile',
    });
  }
};

// Search roommates with advanced filters
export const searchRoommates = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    
    const {
      city,
      locality,
      gender,
      occupation,
      budgetMin,
      budgetMax,
      sleepSchedule,
      foodPreference,
      smoking,
      drinking,
      personalityType,
      ageMin,
      ageMax,
      lookingForGender,
      petFriendly,
      workFromHome,
      page = 1,
      limit = 12,
      sortBy = 'lastActive',
    } = req.query;

    // Build filter
    const where: any = {
      isActivelySearching: true,
      isProfileComplete: true,
      privacyLevel: { [Op.ne]: 'hidden' },
    };

    // Exclude own profile
    if (userId) {
      where.userId = { [Op.ne]: userId };
    }

    if (city) {
      where[Op.or] = [
        { preferredCity: { [Op.iLike]: `%${city}%` } },
        { preferredCities: { [Op.contains]: [city] } },
      ];
    }

    if (locality) {
      where.preferredLocality = { [Op.iLike]: `%${locality}%` };
    }

    if (gender && gender !== 'any') {
      where.gender = gender;
    }

    if (occupation) {
      where.occupation = occupation;
    }

    if (budgetMin) {
      where.budgetMax = { [Op.gte]: parseInt(budgetMin as string) };
    }

    if (budgetMax) {
      where.budgetMin = { [Op.lte]: parseInt(budgetMax as string) };
    }

    if (sleepSchedule && sleepSchedule !== 'flexible') {
      where.sleepSchedule = sleepSchedule;
    }

    if (foodPreference && foodPreference !== 'no_preference') {
      where.foodPreference = foodPreference;
    }

    if (smoking) {
      where.smoking = smoking;
    }

    if (drinking) {
      where.drinking = drinking;
    }

    if (personalityType) {
      where.personalityType = personalityType;
    }

    if (lookingForGender && lookingForGender !== 'any') {
      where.lookingForGender = lookingForGender;
    }

    if (petFriendly !== undefined) {
      where.petFriendly = petFriendly === 'true';
    }

    if (workFromHome !== undefined) {
      where.workFromHome = workFromHome === 'true';
    }

    if (ageMin) {
      where.age = { ...where.age, [Op.gte]: parseInt(ageMin as string) };
    }

    if (ageMax) {
      where.age = { ...where.age, [Op.lte]: parseInt(ageMax as string) };
    }

    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Determine sort order
    let order: any[] = [['lastActive', 'DESC'], ['createdAt', 'DESC']];
    if (sortBy === 'newest') {
      order = [['createdAt', 'DESC']];
    } else if (sortBy === 'budget_low') {
      order = [['budgetMin', 'ASC']];
    } else if (sortBy === 'budget_high') {
      order = [['budgetMax', 'DESC']];
    }

    const { rows: profiles, count: total } = await RoommateProfile.findAndCountAll({
      where,
      order,
      limit: parseInt(limit as string),
      offset,
    });

    // Apply privacy settings - hide sensitive info based on settings
    const sanitizedProfiles = profiles.map((profile) => {
      const p = profile.toJSON() as any;
      
      // Apply privacy settings
      if (p.privacyLevel === 'matches_only') {
        // Hide some details for non-matches
        delete p.institutionOrCompany;
        p.preferredLocalities = [];
      }
      
      if (p.showPhotoTo === 'no_one') {
        delete p.profilePhotoUrl;
        p.photos = [];
      }
      
      if (!p.showExactLocation) {
        p.preferredLocalities = [];
      }
      
      if (!p.showInstitution) {
        delete p.institutionOrCompany;
      }
      
      if (p.anonymousUntilMatch) {
        p.displayName = 'Anonymous User';
      }
      
      return p;
    });

    return res.json({
      success: true,
      profiles: sanitizedProfiles,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    logger.error('Error searching roommates:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to search roommates',
    });
  }
};

// Get roommate profile by ID
export const getRoommateProfileById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;

    const profile = await RoommateProfile.findByPk(id);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    // Increment view count if viewing someone else's profile
    if (profile.userId !== userId) {
      await profile.update({ profileViews: profile.profileViews + 1 });
    }

    // Apply privacy settings
    const profileData = profile.toJSON() as any;
    
    // Check if they are connected
    let matchInfo = null;
    if (userId) {
      const myProfile = await RoommateProfile.findOne({ where: { userId } });
      if (myProfile) {
        const match = await RoommateMatch.findOne({
          where: {
            [Op.or]: [
              { profileId1: myProfile.id, profileId2: id },
              { profileId1: id, profileId2: myProfile.id },
            ],
          },
        });
        if (match) {
          matchInfo = {
            matchId: match.id,
            status: match.status,
            isMutual: match.isMutual,
            overallScore: match.overallScore,
          };
        }
      }
    }

    // Apply privacy based on connection status
    const isConnected = matchInfo?.isMutual === true;
    
    if (profileData.showContactTo === 'connected_only' && !isConnected && profile.userId !== userId) {
      // Hide contact info
    }
    
    if (profileData.showPhotoTo === 'matches_only' && !matchInfo && profile.userId !== userId) {
      delete profileData.profilePhotoUrl;
      profileData.photos = [];
    }
    
    if (!profileData.showExactLocation && profile.userId !== userId) {
      profileData.preferredLocalities = [];
    }
    
    if (!profileData.showInstitution && profile.userId !== userId) {
      delete profileData.institutionOrCompany;
    }

    return res.json({
      success: true,
      profile: profileData,
      matchInfo,
      isOwnProfile: profile.userId === userId,
    });
  } catch (error) {
    logger.error('Error fetching roommate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
    });
  }
};

// Calculate match score between two profiles
const calculateMatchScore = (profile1: any, profile2: any): any => {
  let lifestyleScore = 0;
  let habitsScore = 0;
  let socialScore = 0;
  let preferencesScore = 0;
  
  // Lifestyle Score (25 points max)
  if (profile1.sleepSchedule === profile2.sleepSchedule || 
      profile1.sleepSchedule === 'flexible' || profile2.sleepSchedule === 'flexible') {
    lifestyleScore += 10;
  }
  if (Math.abs(profile1.cleanlinessLevel - profile2.cleanlinessLevel) <= 1) {
    lifestyleScore += 10;
  }
  if (profile1.workFromHome === profile2.workFromHome) {
    lifestyleScore += 5;
  }
  
  // Habits Score (25 points max)
  if (profile1.foodPreference === profile2.foodPreference || 
      profile1.foodPreference === 'no_preference' || profile2.foodPreference === 'no_preference') {
    habitsScore += 8;
  }
  if (profile1.smoking === profile2.smoking) {
    habitsScore += 7;
  }
  if (profile1.drinking === profile2.drinking) {
    habitsScore += 5;
  }
  if (profile1.petFriendly === profile2.petFriendly) {
    habitsScore += 5;
  }
  
  // Social Score (25 points max)
  if (Math.abs(profile1.socialLevel - profile2.socialLevel) <= 1) {
    socialScore += 10;
  }
  if (profile1.personalityType === profile2.personalityType) {
    socialScore += 8;
  }
  if (profile1.guestFrequency === profile2.guestFrequency) {
    socialScore += 7;
  }
  
  // Preferences Score (25 points max)
  // Budget overlap
  const budgetOverlap = Math.min(profile1.budgetMax, profile2.budgetMax) - 
                        Math.max(profile1.budgetMin, profile2.budgetMin);
  if (budgetOverlap > 0) {
    preferencesScore += 15;
  }
  
  // Location match
  if (profile1.preferredCity === profile2.preferredCity) {
    preferencesScore += 10;
  }
  
  const overallScore = lifestyleScore + habitsScore + socialScore + preferencesScore;
  
  return {
    overallScore,
    lifestyleScore,
    habitsScore,
    socialScore,
    preferencesScore,
  };
};

// Like/Pass a roommate (swipe action)
export const swipeAction = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { targetProfileId, targetUserId, action, message } = req.body; // action: 'like', 'super_like', 'pass'
    
    // Support both targetProfileId and targetUserId
    const targetId = targetProfileId || targetUserId;

    // Get user's profile
    const myProfile = await RoommateProfile.findOne({ where: { userId } });
    if (!myProfile) {
      return res.status(400).json({
        success: false,
        message: 'You need a roommate profile to perform this action',
      });
    }

    // Get target profile - support lookup by profile ID or user ID
    let targetProfile = await RoommateProfile.findByPk(targetId);
    if (!targetProfile) {
      // Try finding by userId
      targetProfile = await RoommateProfile.findOne({ where: { userId: targetId } });
    }
    if (!targetProfile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    // Check if match already exists
    let match = await RoommateMatch.findOne({
      where: {
        [Op.or]: [
          { profileId1: myProfile.id, profileId2: targetProfile.id },
          { profileId1: targetProfile.id, profileId2: myProfile.id },
        ],
      },
    });

    const userAction = action === 'like' ? UserAction.LIKED : 
                       action === 'super_like' ? UserAction.SUPER_LIKED : 
                       action === 'pass' ? UserAction.PASSED : UserAction.NONE;

    if (match) {
      // Update existing match
      const isUser1 = match.profileId1 === myProfile.id;
      const updateData: any = {};
      
      if (isUser1) {
        updateData.user1Action = userAction;
        updateData.user1ActionDate = new Date();
      } else {
        updateData.user2Action = userAction;
        updateData.user2ActionDate = new Date();
      }

      // Check for mutual like
      const otherAction = isUser1 ? match.user2Action : match.user1Action;
      if ((userAction === UserAction.LIKED || userAction === UserAction.SUPER_LIKED) &&
          (otherAction === UserAction.LIKED || otherAction === UserAction.SUPER_LIKED)) {
        updateData.isMutual = true;
        updateData.mutualDate = new Date();
        updateData.status = MatchStatus.MUTUAL;
        updateData.chatEnabled = true;
      }

      await match.update(updateData);
    } else {
      // Create new match with score calculation
      const scores = calculateMatchScore(myProfile, targetProfile);
      
      match = await RoommateMatch.create({
        profileId1: myProfile.id,
        profileId2: targetProfile.id,
        user1Action: userAction,
        user1ActionDate: new Date(),
        ...scores,
        isSuperLike: action === 'super_like',
        superLikeBy: action === 'super_like' ? myProfile.id : undefined,
        initialMessage: message,
      });
    }

    // Update stats
    await myProfile.update({ matchesCount: myProfile.matchesCount + 1 });

    return res.json({
      success: true,
      message: action === 'like' || action === 'super_like' 
        ? (match.isMutual ? "It's a match! 🎉 You can now chat with each other." : 'Liked! We\'ll notify them.')
        : 'Passed',
      match: {
        id: match.id,
        isMutual: match.isMutual,
        status: match.status,
        overallScore: match.overallScore,
      },
    });
  } catch (error) {
    logger.error('Error performing swipe action:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to perform action',
    });
  }
};

// Get my matches
export const getMyMatches = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { status, page = 1, limit = 20 } = req.query;

    const myProfile = await RoommateProfile.findOne({ where: { userId } });
    if (!myProfile) {
      return res.status(400).json({
        success: false,
        message: 'Roommate profile not found',
      });
    }

    const where: any = {
      [Op.or]: [
        { profileId1: myProfile.id },
        { profileId2: myProfile.id },
      ],
    };

    if (status === 'mutual') {
      where.isMutual = true;
    } else if (status === 'pending') {
      where.isMutual = false;
      where[Op.or] = [
        { profileId1: myProfile.id, user2Action: UserAction.NONE },
        { profileId2: myProfile.id, user1Action: UserAction.NONE },
      ];
    } else if (status === 'liked_me') {
      where.profileId2 = myProfile.id;
      where.user1Action = { [Op.in]: [UserAction.LIKED, UserAction.SUPER_LIKED] };
      where.user2Action = UserAction.NONE;
    }

    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    const { rows: matches, count: total } = await RoommateMatch.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit as string),
      offset,
    });

    // Get profile details for each match
    const matchesWithProfiles = await Promise.all(matches.map(async (match) => {
      const otherProfileId = match.profileId1 === myProfile.id ? match.profileId2 : match.profileId1;
      const otherProfile = await RoommateProfile.findByPk(otherProfileId, {
        attributes: ['id', 'displayName', 'age', 'gender', 'occupation', 'profilePhotoUrl', 
                     'preferredCity', 'budgetMin', 'budgetMax', 'lastActive'],
      });
      
      return {
        ...match.toJSON(),
        otherProfile,
        isUser1: match.profileId1 === myProfile.id,
      };
    }));

    return res.json({
      success: true,
      matches: matchesWithProfiles,
      myProfileId: myProfile.id,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    logger.error('Error fetching matches:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch matches',
    });
  }
};

// Delete/Deactivate roommate profile
export const deleteRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const profile = await RoommateProfile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Roommate profile not found',
      });
    }

    // Soft delete - set to inactive
    await profile.update({ 
      isActivelySearching: false,
      privacyLevel: PrivacyLevel.HIDDEN,
    });

    return res.json({
      success: true,
      message: 'Roommate profile deactivated successfully. You can reactivate it anytime.',
    });
  } catch (error) {
    logger.error('Error deleting roommate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete roommate profile',
    });
  }
};

// Get roommate stats (for dashboard)
export const getRoommateStats = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const myProfile = await RoommateProfile.findOne({ where: { userId } });
    if (!myProfile) {
      return res.json({
        success: true,
        hasProfile: false,
      });
    }

    // Count mutual matches
    const mutualMatches = await RoommateMatch.count({
      where: {
        [Op.or]: [
          { profileId1: myProfile.id },
          { profileId2: myProfile.id },
        ],
        isMutual: true,
      },
    });

    // Count people who liked me (pending)
    const likedMe = await RoommateMatch.count({
      where: {
        profileId2: myProfile.id,
        user1Action: { [Op.in]: [UserAction.LIKED, UserAction.SUPER_LIKED] },
        user2Action: UserAction.NONE,
      },
    });

    return res.json({
      success: true,
      hasProfile: true,
      stats: {
        profileViews: myProfile.profileViews,
        mutualMatches,
        pendingLikes: likedMe,
        totalMatches: myProfile.matchesCount,
        isVerified: myProfile.isVerified,
        trustScore: myProfile.trustScore,
      },
    });
  } catch (error) {
    logger.error('Error fetching roommate stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch stats',
    });
  }
};
