import { Request, Response } from 'express';
import { Op, literal } from 'sequelize';
import { RoommateProfile, RoommateMatch, ConnectionRequest } from '../models';
import { v4 as uuidv4 } from 'uuid';
import type { AuthRequest } from '../middleware/auth.middleware';

// ============================================
// RentMate - Smart Roommate Matching Controller
// Privacy-First, Personality-Based Matching
// ============================================

/**
 * Calculate compatibility score between two roommate profiles
 * Uses weighted scoring across multiple lifestyle categories
 */
const calculateCompatibility = (profile1: any, profile2: any): {
  overall: number;
  lifestyle: number;
  habits: number;
  social: number;
  preferences: number;
  details: object;
} => {
  let lifestyleScore = 0;
  let habitsScore = 0;
  let socialScore = 0;
  let preferencesScore = 0;
  const details: any = {};

  // ===== LIFESTYLE SCORE (Weight: 30%) =====
  // Sleep schedule matching
  const sleepMatch = profile1.sleep_schedule === profile2.sleep_schedule;
  details.sleep_schedule = sleepMatch ? 100 : 
    (Math.abs(['early_bird', 'normal', 'night_owl', 'flexible'].indexOf(profile1.sleep_schedule) - 
     ['early_bird', 'normal', 'night_owl', 'flexible'].indexOf(profile2.sleep_schedule)) === 1 ? 60 : 30);
  lifestyleScore += details.sleep_schedule * 0.35;

  // Cleanliness matching
  const cleanMatch = profile1.cleanliness_level === profile2.cleanliness_level;
  details.cleanliness = cleanMatch ? 100 :
    (Math.abs(['very_tidy', 'tidy', 'moderate', 'relaxed'].indexOf(profile1.cleanliness_level) -
     ['very_tidy', 'tidy', 'moderate', 'relaxed'].indexOf(profile2.cleanliness_level)) === 1 ? 70 : 40);
  lifestyleScore += details.cleanliness * 0.35;

  // Noise tolerance matching
  const noiseMatch = profile1.noise_tolerance === profile2.noise_tolerance;
  details.noise_tolerance = noiseMatch ? 100 :
    (Math.abs(['silent', 'quiet', 'moderate', 'loud_ok'].indexOf(profile1.noise_tolerance) -
     ['silent', 'quiet', 'moderate', 'loud_ok'].indexOf(profile2.noise_tolerance)) === 1 ? 65 : 35);
  lifestyleScore += details.noise_tolerance * 0.30;

  // ===== HABITS SCORE (Weight: 25%) =====
  // Smoking preference
  if (profile1.smoking_preference === profile2.smoking_preference) {
    details.smoking = 100;
  } else if (profile1.smoking_preference === 'flexible' || profile2.smoking_preference === 'flexible') {
    details.smoking = 75;
  } else if (profile1.smoking_preference === 'outside_only' || profile2.smoking_preference === 'outside_only') {
    details.smoking = 50;
  } else {
    details.smoking = 0; // Smoker + No smoking is incompatible
  }
  habitsScore += details.smoking * 0.35;

  // Drinking preference
  if (profile1.drinking_preference === profile2.drinking_preference) {
    details.drinking = 100;
  } else if (profile1.drinking_preference === 'social_drinker' || profile2.drinking_preference === 'social_drinker') {
    details.drinking = 80;
  } else {
    details.drinking = 50;
  }
  habitsScore += details.drinking * 0.25;

  // Food preference
  if (profile1.food_preference === profile2.food_preference) {
    details.food = 100;
  } else if (profile1.food_preference === 'no_preference' || profile2.food_preference === 'no_preference') {
    details.food = 90;
  } else {
    details.food = 60; // Different but manageable
  }
  habitsScore += details.food * 0.20;

  // Pet preference
  if (profile1.pet_preference === profile2.pet_preference) {
    details.pets = 100;
  } else if (profile1.pet_preference === 'loves_pets' && profile2.pet_preference === 'ok_with_pets') {
    details.pets = 85;
  } else if (profile1.pet_preference === 'no_pets' && profile2.pet_preference !== 'no_pets') {
    details.pets = 20; // Incompatible
  } else {
    details.pets = 60;
  }
  habitsScore += details.pets * 0.20;

  // ===== SOCIAL SCORE (Weight: 25%) =====
  // Social level matching
  const socialLevels = ['very_private', 'private', 'ambivert', 'social', 'very_social'];
  const socialDiff = Math.abs(socialLevels.indexOf(profile1.social_level) - socialLevels.indexOf(profile2.social_level));
  details.social_level = socialDiff === 0 ? 100 : socialDiff === 1 ? 80 : socialDiff === 2 ? 50 : 30;
  socialScore += details.social_level * 0.40;

  // Guest policy matching
  if (profile1.guest_policy === profile2.guest_policy) {
    details.guests = 100;
  } else if (profile1.guest_policy === 'flexible' || profile2.guest_policy === 'flexible') {
    details.guests = 80;
  } else {
    details.guests = 40;
  }
  socialScore += details.guests * 0.30;

  // Personality type (general compatibility)
  const introvertTypes = ['introvert', 'ambivert'];
  const extrovertTypes = ['extrovert', 'ambivert'];
  if (profile1.personality_type === profile2.personality_type ||
      (introvertTypes.includes(profile1.personality_type) && introvertTypes.includes(profile2.personality_type)) ||
      (extrovertTypes.includes(profile1.personality_type) && extrovertTypes.includes(profile2.personality_type))) {
    details.personality = 100;
  } else {
    details.personality = 60; // Opposites can work too
  }
  socialScore += details.personality * 0.30;

  // ===== PREFERENCES SCORE (Weight: 20%) =====
  // Budget overlap
  const budgetOverlap = !(profile1.budget_max < profile2.budget_min || profile2.budget_max < profile1.budget_min);
  details.budget = budgetOverlap ? 100 : 40;
  preferencesScore += details.budget * 0.35;

  // Location preference
  if (profile1.preferred_city === profile2.preferred_city) {
    details.location = 100;
    if (profile1.preferred_locality && profile2.preferred_locality &&
        profile1.preferred_locality === profile2.preferred_locality) {
      details.location = 100;
    }
  } else {
    details.location = 30;
  }
  preferencesScore += details.location * 0.35;

  // Gender preference compatibility
  let genderCompatible = false;
  if (profile1.looking_for_gender === 'any' || profile2.looking_for_gender === 'any') {
    genderCompatible = true;
  } else if (profile1.looking_for_gender === profile2.gender && 
             profile2.looking_for_gender === profile1.gender) {
    genderCompatible = true;
  } else if (profile1.looking_for_gender === 'same_gender' && 
             profile1.gender === profile2.gender) {
    genderCompatible = true;
  }
  details.gender_match = genderCompatible ? 100 : 0;
  preferencesScore += details.gender_match * 0.30;

  // Calculate final scores (normalized to 100)
  const finalLifestyle = Math.round(lifestyleScore);
  const finalHabits = Math.round(habitsScore);
  const finalSocial = Math.round(socialScore);
  const finalPreferences = Math.round(preferencesScore);

  // Weighted overall score
  const overall = Math.round(
    finalLifestyle * 0.30 +
    finalHabits * 0.25 +
    finalSocial * 0.25 +
    finalPreferences * 0.20
  );

  return {
    overall,
    lifestyle: finalLifestyle,
    habits: finalHabits,
    social: finalSocial,
    preferences: finalPreferences,
    details
  };
};

/**
 * Apply privacy filters to profile data based on settings
 */
const applyPrivacyFilters = (profile: any, viewerProfile: any, isMatched: boolean): any => {
  const filtered = { ...profile.toJSON() };

  // Remove sensitive fields always
  delete filtered.email;
  delete filtered.phone;
  delete filtered.user_id;

  // Apply photo visibility
  if (filtered.show_photo_to === 'no_one' ||
      (filtered.show_photo_to === 'matches_only' && !isMatched) ||
      (filtered.show_photo_to === 'verified_only' && !viewerProfile.is_verified)) {
    filtered.profile_photo = null;
  }

  // Apply contact visibility
  if (filtered.show_contact_to === 'no_one' ||
      (filtered.show_contact_to === 'matches_only' && !isMatched) ||
      (filtered.show_contact_to === 'connected_only' && !isMatched)) {
    filtered.phone = null;
    filtered.email = null;
  }

  // Anonymous mode
  if (filtered.anonymous_until_match && !isMatched) {
    filtered.first_name = 'Anonymous';
    filtered.last_name = '';
    filtered.profile_photo = null;
    filtered.institution_name = null;
    filtered.occupation_details = null;
  }

  // Hide institution if setting is off
  if (!filtered.show_institution) {
    filtered.institution_name = null;
    filtered.occupation_details = null;
  }

  // Hide exact location if setting is off
  if (!filtered.show_exact_location) {
    filtered.current_locality = 'Area hidden';
  }

  return filtered;
};

// ============================================
// Controller Methods
// ============================================

/**
 * Create or update roommate profile
 */
export const createOrUpdateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    // SECURITY + MOBILE FIX: ALWAYS use JWT userId — NEVER from body.
    // On mobile the app sends only the JWT; req.body.user_id is undefined.
    // Using req.body.user_id || uuidv4() was creating profiles with random UUIDs
    // that could never be looked up again by the real user, making the profile
    // invisible on mobile and causing a new orphaned profile every POST.
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    // Prevent the caller from overwriting protected fields
    const { user_id: _uid, id: _id, trust_score, is_verified, ...safeBody } = req.body;

    // Check if profile exists
    let profile = await RoommateProfile.findOne({ where: { user_id: userId } });

    if (profile) {
      // Update existing — use safe body (no user_id/id override possible)
      await profile.update(safeBody);
      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: profile,
      });
    } else {
      // Create new — user_id comes from JWT, id is a new UUID
      profile = await RoommateProfile.create({
        ...safeBody,
        user_id: userId,
        id: uuidv4(),
      });
      res.status(201).json({
        success: true,
        message: 'Profile created successfully',
        data: profile,
      });
    }
  } catch (error: any) {
    console.error('Error creating/updating profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save profile',
    });
  }
};

/**
 * Get current user's profile
 */
export const getMyProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    // MOBILE FIX: use JWT userId exclusively.
    // Old code used req.query.user_id or req.body.user_id which the mobile app
    // never sends (it only sends the JWT Authorization header) → always 404 on mobile.
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const profile = await RoommateProfile.findOne({
      where: { user_id: userId }
    });

    if (!profile) {
      res.status(404).json({
        success: false,
        message: 'Profile not found. Please create your roommate profile first.',
      });
      return;
    }

    res.json({
      success: true,
      data: profile,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
    });
  }
};

/**
 * Get profile by ID (with privacy filters)
 */
export const getProfileById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const viewerId = req.query.viewer_id as string;

    const profile = await RoommateProfile.findByPk(id);

    if (!profile) {
      res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
      return;
    }

    // Check if viewer and profile are matched
    let isMatched = false;
    if (viewerId) {
      const viewerProfile = await RoommateProfile.findOne({ where: { user_id: viewerId } });
      if (viewerProfile) {
        const match = await RoommateMatch.findOne({
          where: {
            is_mutual: true,
            [Op.or]: [
              { profile_id_1: viewerProfile.id, profile_id_2: id },
              { profile_id_1: id, profile_id_2: viewerProfile.id }
            ]
          }
        });
        isMatched = !!match;

        // Apply privacy filters
        const filteredProfile = applyPrivacyFilters(profile, viewerProfile, isMatched);
        res.json({
          success: true,
          data: filteredProfile,
          is_matched: isMatched
        });
        return;
      }
    }

    // No viewer, apply strict privacy
    const filteredProfile = applyPrivacyFilters(profile, {}, false);
    res.json({
      success: true,
      data: filteredProfile
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
};

/**
 * Find compatible roommates with smart matching
 */
export const findMatches = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.query.user_id as string;
    const { min_score = 50, limit = 20, offset = 0 } = req.query;

    // Get current user's profile
    const myProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
    if (!myProfile) {
      res.status(404).json({
        success: false,
        message: 'Please create your profile first'
      });
      return;
    }

    // Get blocked profile IDs
    // Deploy: 2026-05-22 — fix: remove overall_score>=40 filter that blocked all matches
    const blockedMatches = await RoommateMatch.findAll({
      where: {
        [Op.or]: [
          { profile_id_1: myProfile.id, user_1_action: 'blocked' },
          { profile_id_2: myProfile.id, user_2_action: 'blocked' }
        ]
      }
    });
    const blockedIds = blockedMatches.map(m => 
      m.profile_id_1 === myProfile.id ? m.profile_id_2 : m.profile_id_1
    );

    // Find potential matches based on basic criteria
    const whereClause: any = {
      id: { [Op.ne]: myProfile.id },
      is_actively_searching: true,
      is_profile_complete: true
    };

    // Exclude blocked profiles
    if (blockedIds.length > 0) {
      whereClause.id = { [Op.notIn]: [...blockedIds, myProfile.id] };
    }

    // Filter by preferred cities if set
    if (myProfile.preferred_cities) {
      try {
        const cities = JSON.parse(myProfile.preferred_cities);
        if (Array.isArray(cities) && cities.length > 0) {
          // Find profiles whose preferred_cities overlap with user's preferred cities
          whereClause[Op.or as any] = cities.map((city: string) => ({
            preferred_cities: { [Op.like]: `%${city}%` }
          }));
        }
      } catch (e) {
        // Invalid JSON, skip city filter
      }
    }

    const potentialMatches = await RoommateProfile.findAll({
      where: whereClause
    });

    // Calculate compatibility for each
    const matchesWithScores = potentialMatches
      .map(profile => {
        const compatibility = calculateCompatibility(myProfile, profile);
        return {
          profile: applyPrivacyFilters(profile, myProfile, false),
          compatibility
        };
      })
      .filter(m => m.compatibility.overall >= Number(min_score))
      .sort((a, b) => b.compatibility.overall - a.compatibility.overall);

    // Paginate
    const paginatedMatches = matchesWithScores.slice(
      Number(offset),
      Number(offset) + Number(limit)
    );

    res.json({
      success: true,
      data: {
        matches: paginatedMatches,
        total: matchesWithScores.length,
        my_profile_id: myProfile.id
      }
    });
  } catch (error: any) {
    console.error('Error finding matches:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to find matches'
    });
  }
};

/**
 * Like or pass on a profile
 */
export const likeOrPass = async (req: Request, res: Response): Promise<void> => {
  try {
    const { target_profile_id, action, is_super_like = false } = req.body;
    // SECURITY FIX: use JWT userId — never req.body.user_id
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    // Get my profile
    const myProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
    if (!myProfile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    // Get target profile
    const targetProfile = await RoommateProfile.findByPk(target_profile_id);
    if (!targetProfile) {
      res.status(404).json({ success: false, message: 'Target profile not found' });
      return;
    }

    // Calculate compatibility
    const compatibility = calculateCompatibility(myProfile, targetProfile);

    // Check if match record exists
    let match = await RoommateMatch.findOne({
      where: {
        [Op.or]: [
          { profile_id_1: myProfile.id, profile_id_2: target_profile_id },
          { profile_id_1: target_profile_id, profile_id_2: myProfile.id }
        ]
      }
    });

    const actionValue = is_super_like ? 'super_liked' : action;
    const now = new Date();

    if (match) {
      // Update existing match
      if (match.profile_id_1 === myProfile.id) {
        match.user_1_action = actionValue;
        match.user_1_action_date = now;
      } else {
        match.user_2_action = actionValue;
        match.user_2_action_date = now;
      }

      // Check for mutual like
      const bothLiked = 
        (match.user_1_action === 'liked' || match.user_1_action === 'super_liked') &&
        (match.user_2_action === 'liked' || match.user_2_action === 'super_liked');

      if (bothLiked && !match.is_mutual) {
        match.is_mutual = true;
        match.mutual_date = now;
        match.status = 'mutual';
        match.chat_enabled = true;
      }

      // Update status based on actions
      if (action === 'blocked') {
        match.status = 'blocked';
      } else if (action === 'passed') {
        match.status = 'passed';
      } else if (action === 'liked' && !match.is_mutual) {
        match.status = 'liked';
      }

      if (is_super_like) {
        match.is_super_like = true;
        match.super_like_by = myProfile.id;
      }

      await match.save();
    } else {
      // Create new match record
      match = await RoommateMatch.create({
        id: uuidv4(),
        profile_id_1: myProfile.id,
        profile_id_2: target_profile_id,
        overall_score: compatibility.overall,
        lifestyle_score: compatibility.lifestyle,
        habits_score: compatibility.habits,
        social_score: compatibility.social,
        preferences_score: compatibility.preferences,
        compatibility_details: JSON.stringify(compatibility.details),
        status: action === 'liked' ? 'liked' : action === 'passed' ? 'passed' : 'pending',
        user_1_action: actionValue,
        user_1_action_date: now,
        user_2_action: 'none',
        is_super_like: is_super_like,
        super_like_by: is_super_like ? myProfile.id : undefined
      });
    }

    res.json({
      success: true,
      message: match.is_mutual ? "It's a match! 🎉" : 
               action === 'liked' ? 'Interest sent!' : 'Profile passed',
      data: {
        match_id: match.id,
        is_mutual: match.is_mutual,
        compatibility: match.is_mutual ? compatibility : undefined
      }
    });
  } catch (error: any) {
    console.error('Error processing action:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process action'
    });
  }
};

/**
 * Get my matches (mutual likes)
 */

/**
 * Share contact with a match
 */
export const shareContact = async (req: Request, res: Response): Promise<void> => {
  try {
    const { match_id } = req.params;
    // SECURITY FIX: use JWT userId — never req.body.user_id
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const myProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
    if (!myProfile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    const match = await RoommateMatch.findByPk(match_id);
    if (!match) {
      res.status(404).json({ success: false, message: 'Match not found' });
      return;
    }

    // Verify user is part of this match
    if (match.profile_id_1 !== myProfile.id && match.profile_id_2 !== myProfile.id) {
      res.status(403).json({ success: false, message: 'Unauthorized' });
      return;
    }

    // Must be mutual match
    if (!match.is_mutual) {
      res.status(400).json({
        success: false,
        message: 'Can only share contact with mutual matches'
      });
      return;
    }

    match.contact_shared = true;
    match.contact_shared_date = new Date();
    match.status = 'connected';
    await match.save();

    res.json({
      success: true,
      message: 'Contact shared successfully! You can now view each other\'s contact details.'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to share contact'
    });
  }
};

/**
 * Report a profile
 */
export const reportProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { profile_id } = req.params;
    const { reason } = req.body;
    // SECURITY FIX: always use JWT userId — never trust req.body.user_id
    // Mobile apps send only the JWT; req.body.user_id was undefined → profile not found
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const myProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
    if (!myProfile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    // Find or create match record to store report
    let match = await RoommateMatch.findOne({
      where: {
        [Op.or]: [
          { profile_id_1: myProfile.id, profile_id_2: profile_id },
          { profile_id_1: profile_id, profile_id_2: myProfile.id }
        ]
      }
    });

    if (match) {
      match.reported = true;
      match.reported_by = myProfile.id;
      match.report_reason = reason;
      match.status = 'blocked';
      
      if (match.profile_id_1 === myProfile.id) {
        match.user_1_action = 'blocked';
      } else {
        match.user_2_action = 'blocked';
      }
      
      await match.save();
    } else {
      await RoommateMatch.create({
        id: uuidv4(),
        profile_id_1: myProfile.id,
        profile_id_2: profile_id,
        overall_score: 0,
        status: 'blocked',
        user_1_action: 'blocked',
        user_1_action_date: new Date(),
        user_2_action: 'none',
        reported: true,
        reported_by: myProfile.id,
        report_reason: reason
      });
    }

    res.json({
      success: true,
      message: 'Profile reported and blocked. Thank you for helping keep our community safe.'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to report profile'
    });
  }
};

/**
 * Update profile privacy settings
 */
export const updatePrivacySettings = async (req: Request, res: Response): Promise<void> => {
  try {
    // SECURITY FIX: always use JWT userId — never trust req.body.user_id
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    const privacyFields = [
      'privacy_level', 'show_photo_to', 'show_contact_to',
      'anonymous_until_match', 'show_institution', 'show_exact_location'
    ];

    const myProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
    if (!myProfile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    // Only update privacy-related fields
    const updateData: any = {};
    privacyFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    await myProfile.update(updateData);

    res.json({
      success: true,
      message: 'Privacy settings updated',
      data: {
        privacy_level: myProfile.privacy_level,
        show_photo_to: myProfile.show_photo_to,
        show_contact_to: myProfile.show_contact_to,
        anonymous_until_match: myProfile.anonymous_until_match,
        show_institution: myProfile.show_institution,
        show_exact_location: myProfile.show_exact_location
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to update privacy settings'
    });
  }
};

/**
 * Toggle profile active status
 */
export const toggleActiveStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    // SECURITY FIX: always use JWT userId — never trust req.body.user_id
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const myProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
    if (!myProfile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    myProfile.is_actively_searching = !myProfile.is_actively_searching;
    await myProfile.save();

    res.json({
      success: true,
      message: myProfile.is_actively_searching ? 
        'Your profile is now visible to potential roommates' : 
        'Your profile is now hidden from search',
      data: { is_actively_searching: myProfile.is_actively_searching }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to update status'
    });
  }
};

// ============================================
// Secure profile update (JWT auth, user_id from token)
// ============================================
export const updateMyProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const profile = await RoommateProfile.findOne({ where: { user_id: userId } });
    if (!profile) {
      res.status(404).json({ success: false, message: 'RentMate profile not found. Please create one first.' });
      return;
    }

    // Allowlist of editable fields (cannot overwrite trust_score, is_verified, user_id, id)
    const EDITABLE_FIELDS = [
      'display_name', 'age', 'gender', 'occupation', 'institution_or_company',
      'preferred_cities', 'preferred_localities', 'budget_min', 'budget_max',
      'move_in_date', 'stay_duration',
      'sleep_schedule', 'wake_up_time', 'sleep_time', 'work_from_home',
      'cleanliness_level', 'noise_tolerance', 'guest_frequency', 'party_habits',
      'food_preference', 'cooking_frequency', 'shared_groceries',
      'smoking', 'drinking',
      'has_pets', 'pet_type', 'pet_friendly',
      'personality_type', 'social_level',
      'study_music', 'common_area_usage',
      'ac_preference', 'room_temperature',
      'bio', 'interests', 'languages',
      'profile_photo_url', 'cover_photo_url', 'photos',
      'is_actively_searching', 'is_profile_complete',
    ];

    const updates: Record<string, any> = {};
    for (const field of EDITABLE_FIELDS) {
      if (field in req.body) {
        // Serialize arrays to JSON if passed as JS arrays
        const val = req.body[field];
        if (Array.isArray(val) && ['preferred_cities', 'preferred_localities', 'interests', 'languages', 'photos'].includes(field)) {
          updates[field] = JSON.stringify(val);
        } else {
          updates[field] = val;
        }
      }
    }

    await profile.update(updates);

    // Return enriched data
    const data = profile.toJSON() as any;
    const safeParse = (raw: any): any[] => {
      if (!raw) return [];
      if (Array.isArray(raw)) return raw;
      try { const p = JSON.parse(raw); return Array.isArray(p) ? p : [p]; } catch { return raw ? [raw] : []; }
    };
    data.preferred_cities  = safeParse(data.preferred_cities);
    data.interests         = safeParse(data.interests);
    data.languages         = safeParse(data.languages);
    data.preferred_city    = data.preferred_cities[0] || '';

    res.json({ success: true, message: 'Profile updated successfully', data });
  } catch (error: any) {
    console.error('updateMyProfile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

/**
 * Shared helper: derive up to 3 human-readable shared-trait strings
 * from two profiles and the score details breakdown.
 */
const deriveSharedTraits = (me: any, them: any, details: any): string[] => {
  const traits: string[] = [];
  try {
    if (details.sleep_schedule >= 80 && me.sleep_schedule === them.sleep_schedule) {
      const labels: Record<string, string> = {
        early_bird: 'Early risers', night_owl: 'Night owls', flexible: 'Flexible schedule',
      };
      traits.push(labels[me.sleep_schedule] || 'Same sleep schedule');
    }
    if (details.cleanliness >= 80 && me.cleanliness_level === them.cleanliness_level)
      traits.push('Same cleanliness level');
    if (details.food >= 80 && me.food_preference === them.food_preference)
      traits.push('Same food preference');
    if (details.smoking >= 80 && me.smoking === them.smoking)
      traits.push('Same smoking preference');
    if (details.social_level >= 70 && me.personality_type === them.personality_type)
      traits.push('Similar personality');
    const budgetOverlap =
      me.budget_min <= them.budget_max && them.budget_min <= me.budget_max;
    if (budgetOverlap) traits.push('Compatible budget');
  } catch { /* ignore */ }
  return traits.slice(0, 3);
};

/** Safe JSON-parse a possibly-stringified array field */
const safeParse = (raw: any, fallback: any[] = []): any[] => {
  if (!raw) return fallback;
  if (Array.isArray(raw)) return raw;
  try { const p = JSON.parse(raw); return Array.isArray(p) ? p : [p]; } catch { return fallback; }
};

// ============================================
// Import ComputedMatch model
// ============================================
import ComputedMatch from '../models/ComputedMatch.model';

/**
 * GET /matches/my  (JWT-authenticated)
 *
 * Returns compatibility-engine matches from the computed_matches table.
 * Falls back to live computation via calculateCompatibility if computed_matches
 * is empty (e.g. before first recompute-all run).
 *
 * Query params:
 *   sort  — 'score' (default) | 'newest' | 'random'
 *   seed  — integer seed for deterministic md5 shuffle (used with sort=random)
 *   since — ISO date: only return matches computed after this date
 */
export const getMyMatchesMutual = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const sort = ((req.query.sort as string) || 'score') as 'score' | 'newest' | 'random';
    const rawSeed = parseInt(req.query.seed as string);
    const seed = isNaN(rawSeed) ? 0 : Math.max(0, Math.min(999999, rawSeed));
    const since = req.query.since as string | undefined;

    const myProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
    if (!myProfile) {
      res.status(404).json({
        success: false,
        message: 'No RentMate profile found. Complete your profile first.',
      });
      return;
    }

    // ── WHERE clause ──────────────────────────────────────────────────────
    const whereClause: any = { profile_id: myProfile.id };
    if (since) {
      const sinceDate = new Date(since);
      if (!isNaN(sinceDate.getTime())) {
        whereClause.computed_at = { [Op.gt]: sinceDate };
      }
    }

    // ── ORDER clause ──────────────────────────────────────────────────────
    let orderClause: any;
    if (sort === 'random') {
      orderClause = [[literal(`md5(computed_matches.id::text || '${seed}'::text)`), 'ASC']];
    } else if (sort === 'newest') {
      orderClause = [['computed_at', 'DESC']];
    } else {
      orderClause = [['compatibility_score', 'DESC']];
    }

    // ── Fetch computed matches ─────────────────────────────────────────────
    let computed = await ComputedMatch.findAll({
      where: whereClause,
      include: [{ model: RoommateProfile, as: 'matched_profile', required: true }],
      order: orderClause,
    });

    console.log(
      `[getMyMatchesMutual] profile=${myProfile.id} sort=${sort} since=${since || 'none'} ` +
      `→ ${computed.length} computed matches found`
    );

    // ── Live fallback: if no computed matches exist, compute on-the-fly ───
    // This handles the period before recompute-all has been run.
    if (computed.length === 0 && !since) {
      console.log('[getMyMatchesMutual] computed_matches empty — using live fallback');

      const blockedMatches = await RoommateMatch.findAll({
        where: {
          [Op.or]: [
            { profile_id_1: myProfile.id, user_1_action: 'blocked' },
            { profile_id_2: myProfile.id, user_2_action: 'blocked' },
          ],
        },
      });
      const blockedIds = blockedMatches.map((m) =>
        m.profile_id_1 === myProfile.id ? m.profile_id_2 : m.profile_id_1
      );

      const potentialProfiles = await RoommateProfile.findAll({
        where: {
          id: {
            [Op.notIn]: blockedIds.length
              ? [...blockedIds, myProfile.id]
              : [myProfile.id],
          },
          is_actively_searching: true,
        },
      });

      // Compute scores and build synthetic computed-match objects
      const liveMatches = potentialProfiles
        .map((p) => {
          const compat = calculateCompatibility(myProfile, p);
          return { profile: p, compat };
        })
        .filter((x) => x.compat.overall > 0)
        .sort((a, b) =>
          sort === 'newest' ? 0 : b.compat.overall - a.compat.overall
        );

      // Build connection status map
      const allUserIds = liveMatches.map((x) => (x.profile as any).user_id).filter(Boolean);
      const connections = allUserIds.length
        ? await ConnectionRequest.findAll({
            where: {
              [Op.or]: [
                { sender_id: userId, receiver_id: { [Op.in]: allUserIds } },
                { receiver_id: userId, sender_id: { [Op.in]: allUserIds } },
              ],
            },
          })
        : [];

      const liveResults = liveMatches.map(({ profile: p, compat }) => {
        const othJson: any = p.toJSON ? p.toJSON() : { ...p };
        othJson.preferred_cities = safeParse(othJson.preferred_cities);
        othJson.interests = safeParse(othJson.interests);
        othJson.languages = safeParse(othJson.languages);
        othJson.preferred_city = othJson.preferred_cities[0] || '';
        delete othJson.email;
        delete othJson.phone;

        const conn = connections.find(
          (c) => c.sender_id === othJson.user_id || c.receiver_id === othJson.user_id
        );
        let connection_status = 'none';
        let connection_request_id: string | null = null;
        if (conn) {
          connection_request_id = conn.id;
          if (conn.status === 'accepted') connection_status = 'connected';
          else if (conn.sender_id === userId) connection_status = 'pending_sent';
          else connection_status = 'pending_received';
        }

        return {
          match_id: `live-${p.id}`,
          matched_at: new Date().toISOString(),
          compatibility_score: compat.overall,
          compatibility: {
            overall: compat.overall,
            lifestyle: compat.lifestyle,
            habits: compat.habits,
            social: compat.social,
            preferences: compat.preferences,
            details: compat.details,
          },
          shared_traits: deriveSharedTraits(myProfile, p, compat.details),
          is_super_like: false,
          they_super_liked: false,
          chat_enabled: connection_status === 'connected',
          profile: othJson,
          connection_status,
          connection_request_id,
        };
      });

      res.json({ success: true, data: { matches: liveResults, total: liveResults.length } });
      return;
    }

    // ── Build connection status map (batch) ───────────────────────────────
    const matchedUserIds = computed
      .map((c) => (c as any).matched_profile?.user_id)
      .filter(Boolean);

    const connections = matchedUserIds.length
      ? await ConnectionRequest.findAll({
          where: {
            [Op.or]: [
              { sender_id: userId, receiver_id: { [Op.in]: matchedUserIds } },
              { receiver_id: userId, sender_id: { [Op.in]: matchedUserIds } },
            ],
          },
        })
      : [];

    // ── Format results ────────────────────────────────────────────────────
    const results = computed
      .map((m) => {
        const profile: any = (m as any).matched_profile;
        if (!profile) return null;

        const othJson: any = profile.toJSON ? profile.toJSON() : { ...profile };
        othJson.preferred_cities = safeParse(othJson.preferred_cities);
        othJson.interests = safeParse(othJson.interests);
        othJson.languages = safeParse(othJson.languages);
        othJson.preferred_city = othJson.preferred_cities[0] || '';
        delete othJson.email;
        delete othJson.phone;

        const breakdown = (() => {
          try { return JSON.parse(m.score_breakdown || '{}'); } catch { return {}; }
        })();

        const conn = connections.find(
          (c) => c.sender_id === othJson.user_id || c.receiver_id === othJson.user_id
        );
        let connection_status = 'none';
        let connection_request_id: string | null = null;
        if (conn) {
          connection_request_id = conn.id;
          if (conn.status === 'accepted') connection_status = 'connected';
          else if (conn.sender_id === userId) connection_status = 'pending_sent';
          else connection_status = 'pending_received';
        }

        return {
          match_id: m.id,
          matched_at: m.computed_at?.toISOString() || new Date().toISOString(),
          compatibility_score: m.compatibility_score,
          compatibility: {
            overall: m.compatibility_score,
            lifestyle: breakdown.lifestyle ?? 0,
            habits: breakdown.habits ?? 0,
            social: breakdown.social ?? 0,
            preferences: breakdown.preferences ?? 0,
            details: breakdown.details ?? {},
          },
          shared_traits: deriveSharedTraits(myProfile, profile, breakdown.details || {}),
          is_super_like: false,
          they_super_liked: false,
          chat_enabled: connection_status === 'connected',
          profile: othJson,
          connection_status,
          connection_request_id,
        };
      })
      .filter(Boolean);

    res.json({ success: true, data: { matches: results, total: results.length } });
  } catch (error: any) {
    console.error('getMyMatchesMutual error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch matches' });
  }
};

/**
 * GET /matches/new-since?since=ISO_DATE  (JWT-authenticated)
 * Returns count of new computed matches since the given timestamp.
 * Used for the frontend nudge banner.
 */
export const getNewMatchesSince = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const since = req.query.since as string;
    if (!since) {
      res.status(400).json({ success: false, message: '?since=ISO_DATE is required' });
      return;
    }
    const sinceDate = new Date(since);
    if (isNaN(sinceDate.getTime())) {
      res.status(400).json({ success: false, message: 'Invalid ISO date for since' });
      return;
    }

    const myProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
    if (!myProfile) {
      res.json({ success: true, data: { count: 0, latest_score: 0 } });
      return;
    }

    const count = await ComputedMatch.count({
      where: {
        profile_id: myProfile.id,
        computed_at: { [Op.gt]: sinceDate },
      },
    });

    res.json({ success: true, data: { count, latest_score: 0 } });
  } catch (error: any) {
    console.error('getNewMatchesSince error:', error);
    res.status(500).json({ success: false, message: 'Failed to check new matches' });
  }
};

/**
 * POST /matches/recompute-all  (admin-secret protected)
 *
 * Seeds/refreshes the computed_matches table for ALL active profiles.
 * Run once after deploying to backfill existing users who never got computed rows.
 * Subsequent new/updated profiles get rows via createOrUpdateProfile hook.
 *
 * Header required: x-admin-secret: <ADMIN_SECRET env var>
 */
export const recomputeAllMatches = async (req: Request, res: Response): Promise<void> => {
  try {
    const secret = process.env.ADMIN_SECRET;
    if (secret && req.headers['x-admin-secret'] !== secret) {
      res.status(403).json({ success: false, message: 'Forbidden — invalid admin secret' });
      return;
    }

    const allProfiles = await RoommateProfile.findAll({
      where: { is_actively_searching: true },
    });

    if (allProfiles.length < 2) {
      res.json({
        success: true,
        message: 'Not enough active profiles to match',
        total_match_rows_inserted: 0,
      });
      return;
    }

    console.log(`[recomputeAllMatches] Starting recompute for ${allProfiles.length} profiles...`);
    let totalInserted = 0;

    for (let i = 0; i < allProfiles.length; i++) {
      const profileA = allProfiles[i];
      const scoredRows: any[] = [];

      for (let j = 0; j < allProfiles.length; j++) {
        if (i === j) continue;
        const profileB = allProfiles[j];

        const compat = calculateCompatibility(profileA, profileB);
        if (compat.overall < 1) continue; // skip zero-score pairs

        scoredRows.push({
          id: uuidv4(),
          profile_id: profileA.id,
          matched_profile_id: profileB.id,
          compatibility_score: compat.overall,
          score_breakdown: JSON.stringify({
            lifestyle: compat.lifestyle,
            habits: compat.habits,
            social: compat.social,
            preferences: compat.preferences,
            details: compat.details,
          }),
          is_seen: false,
          computed_at: new Date(),
        });
      }

      if (scoredRows.length > 0) {
        await ComputedMatch.bulkCreate(scoredRows, {
          updateOnDuplicate: ['compatibility_score', 'score_breakdown', 'computed_at'],
        });
        totalInserted += scoredRows.length;
      }

      // Small pause every 50 users to avoid DB overload
      if (i > 0 && i % 50 === 0) {
        await new Promise((resolve) => setTimeout(resolve, 50));
        console.log(`[recomputeAllMatches] Progress: ${i}/${allProfiles.length} profiles done`);
      }
    }

    console.log(`[recomputeAllMatches] Done — ${totalInserted} rows inserted/updated`);
    res.json({
      success: true,
      message: `Recomputed matches for ${allProfiles.length} profiles`,
      total_match_rows_inserted: totalInserted,
    });
  } catch (error: any) {
    console.error('recomputeAllMatches error:', error);
    res.status(500).json({ success: false, message: 'Failed to recompute matches' });
  }
};

export default {
  createOrUpdateProfile,
  updateMyProfile,
  getMyProfile,
  getProfileById,
  findMatches,
  likeOrPass,
  getMyMatchesMutual,
  getNewMatchesSince,
  recomputeAllMatches,
  shareContact,
  reportProfile,
  updatePrivacySettings,
  toggleActiveStatus
};

