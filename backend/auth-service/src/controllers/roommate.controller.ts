import { Request, Response } from 'express';
import { Op, literal } from 'sequelize';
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
  StayDuration,
  GuestFrequency,
  PartyHabits,
  CookingFrequency,
  CommonAreaUsage,
  ShowPhotoTo,
  ShowContactTo
} from '../models/RoommateProfile.model';
import RoommateMatch, { MatchStatus, UserAction } from '../models/RoommateMatch.model';
import { logger } from '../utils/logger';

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Always place the smaller UUID in profileId1 so every pair has exactly one row. */
const normalizePair = (a: string, b: string): [string, string] =>
  a < b ? [a, b] : [b, a];

/** Determine which "side" a profile is on in a normalized match row. */
const sideOf = (match: RoommateMatch, myProfileId: string): 1 | 2 =>
  match.profileId1 === myProfileId ? 1 : 2;

// Allowed profile fields for update (whitelist)
const ALLOWED_UPDATE_FIELDS = new Set([
  'displayName', 'age', 'gender', 'occupation', 'institutionOrCompany',
  'preferredCities', 'preferredLocalities', 'preferredCity', 'preferredLocality',
  'budgetMin', 'budgetMax', 'moveInDate', 'stayDuration',
  'sleepSchedule', 'wakeUpTime', 'sleepTime', 'workFromHome',
  'cleanlinessLevel', 'noiseTolerance', 'guestFrequency', 'partyHabits',
  'foodPreference', 'cookingFrequency', 'sharedGroceries',
  'smoking', 'drinking',
  'hasPets', 'petType', 'petFriendly',
  'personalityType', 'socialLevel',
  'studyMusic', 'commonAreaUsage',
  'acPreference', 'roomTemperature',
  'lookingForGender',
  'bio', 'interests', 'languages',
  'profilePhotoUrl', 'photos',
  'privacyLevel', 'showPhotoTo', 'showContactTo',
  'showInstitution', 'showExactLocation', 'anonymousUntilMatch',
  'isActivelySearching', 'matchScoreThreshold',
]);

// ─── Check Roommate Profile ────────────────────────────────────────────────────

export const checkRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const profile = await RoommateProfile.findOne({ where: { userId } });
    return res.json({
      success: true,
      hasProfile: !!profile,
      profile: profile || null,
    });
  } catch (error: any) {
    logger.error('Check roommate profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to check roommate profile' });
  }
};

// ─── Create Roommate Profile ───────────────────────────────────────────────────

export const createRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const existing = await RoommateProfile.findOne({ where: { userId } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Roommate profile already exists' });
    }

    const {
      displayName, age, gender, occupation, institutionOrCompany,
      preferredCities, preferredLocalities, preferredCity, preferredLocality,
      budgetMin, budgetMax, moveInDate, stayDuration,
      sleepSchedule, wakeUpTime, sleepTime, workFromHome,
      cleanlinessLevel, noiseTolerance, guestFrequency, partyHabits,
      foodPreference, cookingFrequency, sharedGroceries,
      smoking, drinking,
      hasPets, petType, petFriendly,
      personalityType, socialLevel,
      studyMusic, commonAreaUsage,
      acPreference, roomTemperature,
      lookingForGender,
      bio, interests, languages,
      profilePhotoUrl, photos,
      privacyLevel, showPhotoTo, showContactTo,
      showInstitution, showExactLocation, anonymousUntilMatch,
      matchScoreThreshold,
    } = req.body;

    // Server-side validation
    if (!displayName || !age || !gender || !occupation) {
      return res.status(400).json({ success: false, message: 'displayName, age, gender, and occupation are required' });
    }
    if (typeof age === 'number' && (age < 18 || age > 100)) {
      return res.status(400).json({ success: false, message: 'Age must be between 18 and 100' });
    }
    if (budgetMin != null && budgetMax != null && Number(budgetMin) > Number(budgetMax)) {
      return res.status(400).json({ success: false, message: 'budgetMin cannot exceed budgetMax' });
    }

    const profile = await RoommateProfile.create({
      userId,
      displayName,
      age,
      gender,
      occupation,
      institutionOrCompany: institutionOrCompany || null,
      preferredCities: preferredCities || [],
      preferredLocalities: preferredLocalities || [],
      preferredCity: preferredCity || null,
      preferredLocality: preferredLocality || null,
      budgetMin: budgetMin || 0,
      budgetMax: budgetMax || 50000,
      moveInDate: moveInDate || null,
      stayDuration: stayDuration || StayDuration.FLEXIBLE,
      sleepSchedule: sleepSchedule || SleepSchedule.FLEXIBLE,
      wakeUpTime: wakeUpTime || null,
      sleepTime: sleepTime || null,
      workFromHome: workFromHome ?? false,
      cleanlinessLevel: cleanlinessLevel ?? 3,
      noiseTolerance: noiseTolerance ?? 3,
      guestFrequency: guestFrequency || GuestFrequency.SOMETIMES,
      partyHabits: partyHabits || PartyHabits.OCCASIONALLY,
      foodPreference: foodPreference || FoodPreference.NO_PREFERENCE,
      cookingFrequency: cookingFrequency || CookingFrequency.FEW_TIMES_WEEK,
      sharedGroceries: sharedGroceries ?? false,
      smoking: smoking || SmokingPreference.NEVER,
      drinking: drinking || DrinkingPreference.SOCIALLY,
      hasPets: hasPets ?? false,
      petType: petType || null,
      petFriendly: petFriendly ?? true,
      personalityType: personalityType || PersonalityType.AMBIVERT,
      socialLevel: socialLevel ?? 3,
      studyMusic: studyMusic ?? false,
      commonAreaUsage: commonAreaUsage || CommonAreaUsage.MODERATE,
      acPreference: acPreference ?? false,
      roomTemperature: roomTemperature || 'moderate',
      lookingForGender: lookingForGender || LookingForGender.ANY,
      bio: bio || null,
      interests: interests || [],
      languages: languages || [],
      profilePhotoUrl: profilePhotoUrl || null,
      photos: photos || [],
      privacyLevel: privacyLevel || PrivacyLevel.PUBLIC,
      showPhotoTo: showPhotoTo || ShowPhotoTo.EVERYONE,
      showContactTo: showContactTo || ShowContactTo.MATCHES_ONLY,
      showInstitution: showInstitution ?? true,
      showExactLocation: showExactLocation ?? false,
      anonymousUntilMatch: anonymousUntilMatch ?? false,
      isActivelySearching: true,
      isProfileComplete: true,
      matchScoreThreshold: matchScoreThreshold ?? 30,
    });

    logger.info(`Roommate profile created for user ${userId}`);
    return res.status(201).json({ success: true, profile });
  } catch (error: any) {
    logger.error('Create roommate profile error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ success: false, message: 'Roommate profile already exists' });
    }
    return res.status(500).json({ success: false, message: 'Failed to create roommate profile' });
  }
};

// ─── Get My Roommate Profile ───────────────────────────────────────────────────

export const getMyRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const profile = await RoommateProfile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Roommate profile not found' });
    }

    return res.json({ success: true, profile });
  } catch (error: any) {
    logger.error('Get my roommate profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to get roommate profile' });
  }
};

// ─── Update Roommate Profile (whitelisted fields only) ─────────────────────────

export const updateRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const profile = await RoommateProfile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Roommate profile not found' });
    }

    // Only allow whitelisted fields
    const updates: Record<string, any> = {};
    for (const [key, value] of Object.entries(req.body)) {
      if (ALLOWED_UPDATE_FIELDS.has(key)) {
        updates[key] = value;
      }
    }

    // Validate numeric ranges
    if (updates.age != null && (updates.age < 18 || updates.age > 100)) {
      return res.status(400).json({ success: false, message: 'Age must be between 18 and 100' });
    }
    if (updates.cleanlinessLevel != null && (updates.cleanlinessLevel < 1 || updates.cleanlinessLevel > 5)) {
      return res.status(400).json({ success: false, message: 'cleanlinessLevel must be between 1 and 5' });
    }
    if (updates.noiseTolerance != null && (updates.noiseTolerance < 1 || updates.noiseTolerance > 5)) {
      return res.status(400).json({ success: false, message: 'noiseTolerance must be between 1 and 5' });
    }
    if (updates.socialLevel != null && (updates.socialLevel < 1 || updates.socialLevel > 5)) {
      return res.status(400).json({ success: false, message: 'socialLevel must be between 1 and 5' });
    }
    const bMin = updates.budgetMin ?? profile.budgetMin;
    const bMax = updates.budgetMax ?? profile.budgetMax;
    if (Number(bMin) > Number(bMax)) {
      return res.status(400).json({ success: false, message: 'budgetMin cannot exceed budgetMax' });
    }

    await profile.update(updates);
    logger.info(`Roommate profile updated for user ${userId}`);
    return res.json({ success: true, profile });
  } catch (error: any) {
    logger.error('Update roommate profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update roommate profile' });
  }
};

// ─── Search Roommates ──────────────────────────────────────────────────────────

export const searchRoommates = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const myProfile = await RoommateProfile.findOne({ where: { userId } });
    if (!myProfile) {
      return res.status(404).json({ success: false, message: 'Create your roommate profile first' });
    }

    const {
      city, locality, budgetMin, budgetMax, gender,
      occupation, sleepSchedule, foodPreference,
      smoking, drinking, personalityType, lookingForGender,
      page = 1, limit = 20,
    } = req.query;

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));

    // Build filter
    const where: any = {
      userId: { [Op.ne]: userId },                 // exclude self
      isActivelySearching: true,
      isProfileComplete: true,
      privacyLevel: { [Op.ne]: PrivacyLevel.HIDDEN }, // hidden profiles never show
    };

    // ── Gender cross-match ──
    // Show only profiles whose lookingForGender accepts us AND whose gender we accept
    const myGender = myProfile.gender;                     // e.g. 'male'
    const myLookingFor = myProfile.lookingForGender;       // e.g. 'female'

    // Profiles whose gender matches what I'm looking for
    if (gender) {
      where.gender = gender;
    } else if (myLookingFor !== LookingForGender.ANY) {
      if (myLookingFor === LookingForGender.SAME_GENDER) {
        where.gender = myGender;
      } else {
        where.gender = myLookingFor; // 'male' | 'female'
      }
    }

    // Profiles that are looking for someone like me (or anyone)
    where.lookingForGender = {
      [Op.or]: [
        LookingForGender.ANY,
        myGender,                                        // exact match
        ...((myGender as string) === (LookingForGender.SAME_GENDER as string) ? [LookingForGender.SAME_GENDER] : []),
      ],
    };

    // ── Filter: matches_only privacy → only show to users who already matched ──
    // Fetch IDs of profiles that have a mutual match with me
    const mutualMatchIds = await RoommateMatch.findAll({
      attributes: ['profileId1', 'profileId2'],
      where: {
        [Op.or]: [{ profileId1: myProfile.id }, { profileId2: myProfile.id }],
        isMutual: true,
      },
      raw: true,
    });
    const mutualProfileIds = new Set<string>();
    for (const m of mutualMatchIds as any[]) {
      mutualProfileIds.add(m.profile_id_1 === myProfile.id ? m.profile_id_2 : m.profile_id_1);
    }
    // matches_only profiles should only be visible if we have a mutual match OR it's public
    where[Op.or] = [
      { privacyLevel: PrivacyLevel.PUBLIC },
      { id: { [Op.in]: Array.from(mutualProfileIds) } },
    ];

    // Other filters
    if (city) where.preferredCity = city;
    if (locality) where.preferredLocality = locality;
    if (budgetMin || budgetMax) {
      where.budgetMax = { [Op.gte]: Number(budgetMin) || 0 };
      where.budgetMin = { [Op.lte]: Number(budgetMax) || 999999 };
    }
    if (occupation) where.occupation = occupation;
    if (sleepSchedule) where.sleepSchedule = sleepSchedule;
    if (foodPreference) where.foodPreference = foodPreference;
    if (smoking) where.smoking = smoking;
    if (drinking) where.drinking = drinking;
    if (personalityType) where.personalityType = personalityType;

    // Exclude profiles I have already swiped on
    const alreadySwiped = await RoommateMatch.findAll({
      attributes: ['profileId1', 'profileId2'],
      where: {
        [Op.or]: [
          { profileId1: myProfile.id, user1Action: { [Op.ne]: UserAction.NONE } },
          { profileId2: myProfile.id, user2Action: { [Op.ne]: UserAction.NONE } },
        ],
      },
      raw: true,
    });
    const swipedIds = alreadySwiped.map((m: any) =>
      m.profile_id_1 === myProfile.id ? m.profile_id_2 : m.profile_id_1
    );
    if (swipedIds.length > 0) {
      where.id = { [Op.notIn]: swipedIds };
    }

    const { rows: profiles, count } = await RoommateProfile.findAndCountAll({
      where,
      limit: limitNum,
      offset: (pageNum - 1) * limitNum,
      order: [['lastActive', 'DESC'], ['createdAt', 'DESC']],
    });

    // Apply photo-privacy filtering & calculate scores
    const resultsWithScores = profiles.map((p) => {
      const score = calculateMatchScore(myProfile, p);
      const plain = p.toJSON() as any;

      // Photo privacy
      if (plain.showPhotoTo === ShowPhotoTo.NO_ONE) {
        plain.profilePhotoUrl = null;
        plain.photos = [];
      } else if (plain.showPhotoTo === ShowPhotoTo.MATCHES_ONLY && !mutualProfileIds.has(plain.id)) {
        plain.profilePhotoUrl = null;
        plain.photos = [];
      } else if (plain.showPhotoTo === ShowPhotoTo.VERIFIED_ONLY && !myProfile.isVerified) {
        plain.profilePhotoUrl = null;
        plain.photos = [];
      }

      // Contact privacy
      if (plain.showContactTo === ShowContactTo.NO_ONE) {
        delete plain.institutionOrCompany;
        delete plain.preferredLocality;
      } else if (plain.showContactTo === ShowContactTo.MATCHES_ONLY && !mutualProfileIds.has(plain.id)) {
        delete plain.institutionOrCompany;
        delete plain.preferredLocality;
      } else if (plain.showContactTo === ShowContactTo.CONNECTED_ONLY) {
        // connected_only: only if there's a CONNECTED status match
        delete plain.institutionOrCompany;
        delete plain.preferredLocality;
      }

      // anonymous until match
      if (plain.anonymousUntilMatch && !mutualProfileIds.has(plain.id)) {
        plain.displayName = 'Anonymous User';
      }

      return { ...plain, matchScore: score };
    });

    // Sort by score desc
    resultsWithScores.sort((a, b) => b.matchScore.overall - a.matchScore.overall);

    return res.json({
      success: true,
      profiles: resultsWithScores,
      pagination: {
        total: count,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(count / limitNum),
      },
      myProfile,
    });
  } catch (error: any) {
    logger.error('Search roommates error:', error);
    return res.status(500).json({ success: false, message: 'Failed to search roommates' });
  }
};

// ─── Get Single Profile By ID ──────────────────────────────────────────────────

export const getRoommateProfileById = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const { id } = req.params;
    const profile = await RoommateProfile.findByPk(id);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Roommate profile not found' });
    }

    // Atomically increment view if viewer is someone else
    const viewerProfile = await RoommateProfile.findOne({ where: { userId } });
    if (viewerProfile && viewerProfile.id !== profile.id) {
      await RoommateProfile.increment('profileViews', { by: 1, where: { id: profile.id } });
      await profile.reload();
    }

    // Build privacy-safe output
    const plain = profile.toJSON() as any;
    const myProfile = viewerProfile;

    // Check mutual match for privacy
    let isMutualMatch = false;
    if (myProfile && myProfile.id !== profile.id) {
      const [pid1, pid2] = normalizePair(myProfile.id, profile.id);
      const match = await RoommateMatch.findOne({
        where: { profileId1: pid1, profileId2: pid2, isMutual: true },
      });
      isMutualMatch = !!match;
    }

    // Photo privacy
    if (plain.showPhotoTo === ShowPhotoTo.NO_ONE) {
      plain.profilePhotoUrl = null;
      plain.photos = [];
    } else if (plain.showPhotoTo === ShowPhotoTo.MATCHES_ONLY && !isMutualMatch) {
      plain.profilePhotoUrl = null;
      plain.photos = [];
    } else if (plain.showPhotoTo === ShowPhotoTo.VERIFIED_ONLY && myProfile && !myProfile.isVerified) {
      plain.profilePhotoUrl = null;
      plain.photos = [];
    }

    // Contact privacy
    if (plain.showContactTo === ShowContactTo.NO_ONE) {
      delete plain.institutionOrCompany;
      delete plain.preferredLocality;
    } else if (plain.showContactTo === ShowContactTo.MATCHES_ONLY && !isMutualMatch) {
      delete plain.institutionOrCompany;
      delete plain.preferredLocality;
    }

    // anonymous until match
    if (plain.anonymousUntilMatch && !isMutualMatch) {
      plain.displayName = 'Anonymous User';
    }

    // Compute match score if viewer has a profile
    let matchScore = null;
    if (myProfile && myProfile.id !== profile.id) {
      matchScore = calculateMatchScore(myProfile, profile);
    }

    return res.json({ success: true, profile: plain, matchScore });
  } catch (error: any) {
    logger.error('Get roommate profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to get roommate profile' });
  }
};

// ─── Enhanced Match Score Algorithm ────────────────────────────────────────────

export const calculateMatchScore = (
  profile1: RoommateProfile,
  profile2: RoommateProfile
): { overall: number; lifestyle: number; habits: number; social: number; preferences: number } => {
  let lifestyle = 0;    // max 25
  let habits = 0;       // max 25
  let social = 0;       // max 25
  let preferences = 0;  // max 25

  // ── Lifestyle (25 pts) ──
  // Sleep schedule (5 pts)
  if (profile1.sleepSchedule === profile2.sleepSchedule) lifestyle += 5;
  else if (profile1.sleepSchedule === SleepSchedule.FLEXIBLE || profile2.sleepSchedule === SleepSchedule.FLEXIBLE) lifestyle += 3;

  // Cleanliness (5 pts) — compare on 1-5 scale
  const cleanDiff = Math.abs(profile1.cleanlinessLevel - profile2.cleanlinessLevel);
  lifestyle += Math.max(0, 5 - cleanDiff * 2);

  // Noise tolerance (5 pts)
  const noiseDiff = Math.abs(profile1.noiseTolerance - profile2.noiseTolerance);
  lifestyle += Math.max(0, 5 - noiseDiff * 2);

  // Work from home compatibility (3 pts)
  if (profile1.workFromHome === profile2.workFromHome) lifestyle += 3;
  else lifestyle += 1;

  // Stay duration (4 pts)
  if (profile1.stayDuration === profile2.stayDuration) lifestyle += 4;
  else if (profile1.stayDuration === StayDuration.FLEXIBLE || profile2.stayDuration === StayDuration.FLEXIBLE) lifestyle += 2;

  // Age proximity (3 pts) — closer age = more points
  const ageDiff = Math.abs(profile1.age - profile2.age);
  if (ageDiff <= 2) lifestyle += 3;
  else if (ageDiff <= 5) lifestyle += 2;
  else if (ageDiff <= 10) lifestyle += 1;

  // ── Habits (25 pts) ──
  // Food preference (5 pts)
  if (profile1.foodPreference === profile2.foodPreference) habits += 5;
  else if (profile1.foodPreference === FoodPreference.NO_PREFERENCE || profile2.foodPreference === FoodPreference.NO_PREFERENCE) habits += 3;
  else habits += 1;

  // Smoking (5 pts)
  if (profile1.smoking === profile2.smoking) habits += 5;
  else if (
    (profile1.smoking === SmokingPreference.NEVER && profile2.smoking === SmokingPreference.OUTSIDE_ONLY) ||
    (profile2.smoking === SmokingPreference.NEVER && profile1.smoking === SmokingPreference.OUTSIDE_ONLY)
  ) habits += 3;
  else if (
    profile1.smoking === SmokingPreference.REGULARLY || profile2.smoking === SmokingPreference.REGULARLY
  ) habits += 0;
  else habits += 2;

  // Drinking (4 pts)
  if (profile1.drinking === profile2.drinking) habits += 4;
  else if (profile1.drinking === DrinkingPreference.SOCIALLY || profile2.drinking === DrinkingPreference.SOCIALLY) habits += 2;

  // Cooking frequency (3 pts)
  if (profile1.cookingFrequency === profile2.cookingFrequency) habits += 3;
  else habits += 1;

  // Shared groceries willingness (2 pts)
  if (profile1.sharedGroceries && profile2.sharedGroceries) habits += 2;
  else if (profile1.sharedGroceries || profile2.sharedGroceries) habits += 1;

  // Party habits (3 pts)
  if (profile1.partyHabits === profile2.partyHabits) habits += 3;
  else {
    const partyOrder = [PartyHabits.NEVER, PartyHabits.OCCASIONALLY, PartyHabits.WEEKENDS, PartyHabits.FREQUENTLY];
    const idx1 = partyOrder.indexOf(profile1.partyHabits);
    const idx2 = partyOrder.indexOf(profile2.partyHabits);
    if (Math.abs(idx1 - idx2) <= 1) habits += 2;
    else habits += 0;
  }

  // Pet compatibility (3 pts)
  if (profile1.hasPets && !profile2.petFriendly) habits += 0;
  else if (profile2.hasPets && !profile1.petFriendly) habits += 0;
  else if (profile1.hasPets === profile2.hasPets) habits += 3;
  else habits += 2;

  // ── Social (25 pts) ──
  // Personality match (6 pts)
  if (profile1.personalityType === profile2.personalityType) social += 6;
  else if (profile1.personalityType === PersonalityType.AMBIVERT || profile2.personalityType === PersonalityType.AMBIVERT) social += 4;
  else social += 2; // introvert-extrovert can still get along

  // Social level (5 pts)
  const socialDiff = Math.abs(profile1.socialLevel - profile2.socialLevel);
  social += Math.max(0, 5 - socialDiff * 2);

  // Guest frequency (4 pts)
  if (profile1.guestFrequency === profile2.guestFrequency) social += 4;
  else {
    const guestOrder = [GuestFrequency.NEVER, GuestFrequency.RARELY, GuestFrequency.SOMETIMES, GuestFrequency.FREQUENTLY];
    const idx1 = guestOrder.indexOf(profile1.guestFrequency);
    const idx2 = guestOrder.indexOf(profile2.guestFrequency);
    if (Math.abs(idx1 - idx2) <= 1) social += 2;
  }

  // Common area usage (3 pts)
  if (profile1.commonAreaUsage === profile2.commonAreaUsage) social += 3;
  else social += 1;

  // Language overlap (4 pts)
  if (profile1.languages?.length && profile2.languages?.length) {
    const common = profile1.languages.filter((l: string) =>
      profile2.languages.map((x: string) => x.toLowerCase()).includes(l.toLowerCase())
    );
    if (common.length >= 2) social += 4;
    else if (common.length === 1) social += 2;
  }

  // Shared interests (3 pts)
  if (profile1.interests?.length && profile2.interests?.length) {
    const common = profile1.interests.filter((i: string) =>
      profile2.interests.map((x: string) => x.toLowerCase()).includes(i.toLowerCase())
    );
    if (common.length >= 3) social += 3;
    else if (common.length >= 1) social += Math.min(common.length, 2);
  }

  // ── Preferences (25 pts) ──
  // Budget overlap (8 pts)
  const budgetOverlap = Math.min(profile1.budgetMax, profile2.budgetMax) - Math.max(profile1.budgetMin, profile2.budgetMin);
  if (budgetOverlap > 0) {
    const range = Math.max(profile1.budgetMax - profile1.budgetMin, profile2.budgetMax - profile2.budgetMin, 1);
    const ratio = budgetOverlap / range;
    preferences += Math.round(ratio * 8);
  }

  // Location match (7 pts)
  if (profile1.preferredCity && profile2.preferredCity && profile1.preferredCity === profile2.preferredCity) {
    preferences += 4;
    if (profile1.preferredLocality && profile2.preferredLocality && profile1.preferredLocality === profile2.preferredLocality) {
      preferences += 3;
    }
  } else {
    // Check city arrays overlap
    if (profile1.preferredCities?.length && profile2.preferredCities?.length) {
      const commonCities = profile1.preferredCities.filter((c: string) =>
        profile2.preferredCities.map((x: string) => x.toLowerCase()).includes(c.toLowerCase())
      );
      if (commonCities.length > 0) preferences += 3;
    }
  }

  // AC preference (2 pts)
  if (profile1.acPreference === profile2.acPreference) preferences += 2;

  // Room temperature (3 pts)
  if (profile1.roomTemperature === profile2.roomTemperature) preferences += 3;
  else preferences += 1;

  // Study music compatibility (2 pts)
  if (profile1.studyMusic === profile2.studyMusic) preferences += 2;
  else preferences += 1;

  // Move-in date proximity (3 pts)
  if (profile1.moveInDate && profile2.moveInDate) {
    const daysDiff = Math.abs(new Date(profile1.moveInDate).getTime() - new Date(profile2.moveInDate).getTime()) / (1000 * 86400);
    if (daysDiff <= 7) preferences += 3;
    else if (daysDiff <= 30) preferences += 2;
    else if (daysDiff <= 90) preferences += 1;
  } else {
    preferences += 1; // flexible
  }

  // Cap each dimension at 25
  lifestyle = Math.min(25, lifestyle);
  habits = Math.min(25, habits);
  social = Math.min(25, social);
  preferences = Math.min(25, preferences);

  const overall = lifestyle + habits + social + preferences;

  return { overall, lifestyle, habits, social, preferences };
};

// ─── Swipe Action ──────────────────────────────────────────────────────────────

export const swipeAction = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const { targetProfileId, action, message } = req.body;

    // Validate action
    const validActions: string[] = [UserAction.LIKED, UserAction.SUPER_LIKED, UserAction.PASSED, UserAction.BLOCKED];
    if (!targetProfileId || !action || !validActions.includes(action)) {
      return res.status(400).json({
        success: false,
        message: `targetProfileId and action are required. action must be one of: ${validActions.join(', ')}`,
      });
    }

    const myProfile = await RoommateProfile.findOne({ where: { userId } });
    if (!myProfile) {
      return res.status(404).json({ success: false, message: 'Create your roommate profile first' });
    }

    const targetProfile = await RoommateProfile.findByPk(targetProfileId);
    if (!targetProfile) {
      return res.status(404).json({ success: false, message: 'Target profile not found' });
    }

    // Prevent self-swipe
    if (myProfile.id === targetProfile.id) {
      return res.status(400).json({ success: false, message: 'Cannot swipe on yourself' });
    }

    // Normalize pair so (A,B) and (B,A) always map to the same row
    const [pid1, pid2] = normalizePair(myProfile.id, targetProfile.id);
    const iAmUser1 = pid1 === myProfile.id;

    // Find or create match row
    let [match, created] = await RoommateMatch.findOrCreate({
      where: { profileId1: pid1, profileId2: pid2 },
      defaults: {
        profileId1: pid1,
        profileId2: pid2,
        status: MatchStatus.PENDING,
        user1Action: UserAction.NONE,
        user2Action: UserAction.NONE,
        isMutual: false,
        chatEnabled: false,
        contactShared: false,
        isSuperLike: false,
      },
    });

    // Compute scores if new
    if (created) {
      const scores = calculateMatchScore(myProfile, targetProfile);
      await match.update({
        overallScore: scores.overall,
        lifestyleScore: scores.lifestyle,
        habitsScore: scores.habits,
        socialScore: scores.social,
        preferencesScore: scores.preferences,
      });
    }

    // Apply action to the correct side
    const myActionField = iAmUser1 ? 'user1Action' : 'user2Action';
    const myActionDateField = iAmUser1 ? 'user1ActionDate' : 'user2ActionDate';
    const theirActionField = iAmUser1 ? 'user2Action' : 'user1Action';

    const updateData: any = {
      [myActionField]: action,
      [myActionDateField]: new Date(),
    };

    // Handle super like
    if (action === UserAction.SUPER_LIKED) {
      updateData.isSuperLike = true;
      updateData.superLikeBy = myProfile.id;
    }

    // Handle initial message
    if (message && (action === UserAction.LIKED || action === UserAction.SUPER_LIKED)) {
      updateData.initialMessage = message;
    }

    await match.update(updateData);
    await match.reload();

    // Determine status
    const theirAction = (match as any)[theirActionField];

    if (action === UserAction.BLOCKED) {
      await match.update({ status: MatchStatus.BLOCKED });
    } else if (action === UserAction.PASSED) {
      // If the other hasn't acted yet, set status to PASSED, otherwise keep
      if (theirAction === UserAction.NONE) {
        await match.update({ status: MatchStatus.PASSED });
      }
    } else if (action === UserAction.LIKED || action === UserAction.SUPER_LIKED) {
      if (theirAction === UserAction.LIKED || theirAction === UserAction.SUPER_LIKED) {
        // Mutual match!
        await match.update({
          status: MatchStatus.MUTUAL,
          isMutual: true,
          mutualDate: new Date(),
          chatEnabled: true,
        });
        // Increment matchesCount for both profiles (only on mutual, not every like)
        await RoommateProfile.increment('matchesCount', { by: 1, where: { id: myProfile.id } });
        await RoommateProfile.increment('matchesCount', { by: 1, where: { id: targetProfile.id } });
      } else {
        await match.update({ status: MatchStatus.LIKED });
      }
    }

    await match.reload();

    return res.json({
      success: true,
      match: {
        id: match.id,
        status: match.status,
        isMutual: match.isMutual,
        overallScore: match.overallScore,
        lifestyleScore: match.lifestyleScore,
        habitsScore: match.habitsScore,
        socialScore: match.socialScore,
        preferencesScore: match.preferencesScore,
      },
    });
  } catch (error: any) {
    logger.error('Swipe action error:', error);
    return res.status(500).json({ success: false, message: 'Failed to process swipe action' });
  }
};

// ─── Get My Matches ────────────────────────────────────────────────────────────

export const getMyMatches = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const myProfile = await RoommateProfile.findOne({ where: { userId } });
    if (!myProfile) {
      return res.status(404).json({ success: false, message: 'Create your roommate profile first' });
    }

    const { status } = req.query;

    // Base clause: I'm on one side of the match
    const baseWhere: any = {
      [Op.or]: [
        { profileId1: myProfile.id },
        { profileId2: myProfile.id },
      ],
    };

    // Status-specific filters
    if (status === 'mutual') {
      baseWhere.isMutual = true;
    } else if (status === 'liked' || status === 'pending') {
      // Matches where I liked them but they haven't liked back
      baseWhere[Op.and] = [
        {
          [Op.or]: [
            { profileId1: myProfile.id, user1Action: { [Op.in]: [UserAction.LIKED, UserAction.SUPER_LIKED] } },
            { profileId2: myProfile.id, user2Action: { [Op.in]: [UserAction.LIKED, UserAction.SUPER_LIKED] } },
          ],
        },
        { isMutual: false },
      ];
    } else if (status === 'liked_me' || status === 'received') {
      // Matches where they liked me but I haven't acted yet
      baseWhere[Op.and] = [
        {
          [Op.or]: [
            { profileId1: myProfile.id, user2Action: { [Op.in]: [UserAction.LIKED, UserAction.SUPER_LIKED] }, user1Action: UserAction.NONE },
            { profileId2: myProfile.id, user1Action: { [Op.in]: [UserAction.LIKED, UserAction.SUPER_LIKED] }, user2Action: UserAction.NONE },
          ],
        },
      ];
    }
    // Default (no status filter): return all non-blocked matches where either side has acted
    if (!status) {
      baseWhere.status = { [Op.ne]: MatchStatus.BLOCKED };
    }

    const matches = await RoommateMatch.findAll({
      where: baseWhere,
      order: [['updatedAt', 'DESC']],
    });

    // Enrich each match with the "other" profile data
    const enriched = await Promise.all(
      matches.map(async (match) => {
        const side = sideOf(match, myProfile.id);
        const otherProfileId = side === 1 ? match.profileId2 : match.profileId1;
        const otherProfile = await RoommateProfile.findByPk(otherProfileId, {
          attributes: [
            'id', 'userId', 'displayName', 'age', 'gender', 'occupation',
            'institutionOrCompany', 'preferredCity', 'preferredLocality',
            'budgetMin', 'budgetMax', 'bio', 'profilePhotoUrl', 'photos',
            'sleepSchedule', 'foodPreference', 'smoking', 'drinking',
            'personalityType', 'cleanlinessLevel', 'socialLevel',
            'isVerified', 'interests', 'languages',
            'showPhotoTo', 'showContactTo', 'anonymousUntilMatch',
          ],
        });

        if (!otherProfile) return null;

        const otherPlain = otherProfile.toJSON() as any;

        // Apply privacy rules
        if (otherPlain.showPhotoTo === ShowPhotoTo.NO_ONE) {
          otherPlain.profilePhotoUrl = null;
          otherPlain.photos = [];
        } else if (otherPlain.showPhotoTo === ShowPhotoTo.MATCHES_ONLY && !match.isMutual) {
          otherPlain.profilePhotoUrl = null;
          otherPlain.photos = [];
        }

        if (otherPlain.showContactTo === ShowContactTo.NO_ONE) {
          delete otherPlain.institutionOrCompany;
        } else if (otherPlain.showContactTo === ShowContactTo.MATCHES_ONLY && !match.isMutual) {
          delete otherPlain.institutionOrCompany;
        }

        if (otherPlain.anonymousUntilMatch && !match.isMutual) {
          otherPlain.displayName = 'Anonymous User';
        }

        return {
          id: match.id,
          status: match.status,
          isMutual: match.isMutual,
          overallScore: match.overallScore,
          lifestyleScore: match.lifestyleScore,
          habitsScore: match.habitsScore,
          socialScore: match.socialScore,
          preferencesScore: match.preferencesScore,
          isSuperLike: match.isSuperLike,
          chatEnabled: match.chatEnabled,
          contactShared: match.contactShared,
          mutualDate: match.mutualDate,
          myAction: side === 1 ? match.user1Action : match.user2Action,
          theirAction: side === 1 ? match.user2Action : match.user1Action,
          otherProfile: otherPlain,
          createdAt: match.createdAt,
          updatedAt: match.updatedAt,
        };
      })
    );

    const results = enriched.filter(Boolean);

    return res.json({ success: true, matches: results });
  } catch (error: any) {
    logger.error('Get my matches error:', error);
    return res.status(500).json({ success: false, message: 'Failed to get matches' });
  }
};

// ─── Delete / Deactivate Roommate Profile ──────────────────────────────────────

export const deleteRoommateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const profile = await RoommateProfile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Roommate profile not found' });
    }

    // Soft-deactivate rather than hard-delete, so matches are preserved
    await profile.update({
      isActivelySearching: false,
      isProfileComplete: false,
    });

    logger.info(`Roommate profile deactivated for user ${userId}`);
    return res.json({ success: true, message: 'Roommate profile deactivated successfully' });
  } catch (error: any) {
    logger.error('Delete roommate profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete roommate profile' });
  }
};

// ─── Roommate Stats ────────────────────────────────────────────────────────────

export const getRoommateStats = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const profile = await RoommateProfile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Create your roommate profile first' });
    }

    // Total matches where I'm involved
    const totalMatches = await RoommateMatch.count({
      where: {
        [Op.or]: [{ profileId1: profile.id }, { profileId2: profile.id }],
      },
    });

    const mutualMatches = await RoommateMatch.count({
      where: {
        [Op.or]: [{ profileId1: profile.id }, { profileId2: profile.id }],
        isMutual: true,
      },
    });

    // People who liked me (check both sides)
    const likedMe = await RoommateMatch.count({
      where: {
        [Op.or]: [
          {
            profileId1: profile.id,
            user2Action: { [Op.in]: [UserAction.LIKED, UserAction.SUPER_LIKED] },
            user1Action: UserAction.NONE,
          },
          {
            profileId2: profile.id,
            user1Action: { [Op.in]: [UserAction.LIKED, UserAction.SUPER_LIKED] },
            user2Action: UserAction.NONE,
          },
        ],
      },
    });

    // I super-liked
    const superLikes = await RoommateMatch.count({
      where: {
        [Op.or]: [
          { profileId1: profile.id, user1Action: UserAction.SUPER_LIKED },
          { profileId2: profile.id, user2Action: UserAction.SUPER_LIKED },
        ],
      },
    });

    return res.json({
      success: true,
      stats: {
        profileViews: profile.profileViews,
        totalMatches,
        mutualMatches,
        likedMe,
        superLikes,
        matchesCount: profile.matchesCount,
        isVerified: profile.isVerified,
        trustScore: profile.trustScore,
      },
    });
  } catch (error: any) {
    logger.error('Get roommate stats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to get roommate stats' });
  }
};
