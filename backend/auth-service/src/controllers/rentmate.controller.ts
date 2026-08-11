// @ts-nocheck
// TODO: This file needs refactoring to use RoommateProfile/RoommateMatch model types
import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { User, RoommateProfile, RoommateMatch } from '../models';
import { 
  RoommateGender,
  RoommateOccupation,
  SleepSchedule,
  FoodPreference,
  SmokingPreference,
  DrinkingPreference,
  PrivacyLevel
} from '../models/RoommateProfile.model';
import { MatchStatus, UserAction } from '../models/RoommateMatch.model';
import { logger } from '../utils/logger';

// Type aliases for backward compatibility
const RentmateProfile = RoommateProfile;
const RentmateConnection = RoommateMatch;
const RentmateGender = RoommateGender;
const RentmateOccupation = RoommateOccupation;
const RentmateLifestyle = { FLEXIBLE: 'flexible' };
const RentmateFoodPreference = { ANY: 'no_preference' };
const RentmateSmokingPreference = { NO_PREFERENCE: 'never' };
const RentmateDrinkingPreference = { NO_PREFERENCE: 'never' };
const RoomType = { ANY: 'any' };
const RentmateProfileStatus = { ACTIVE: 'active' };
const RentmateVerificationStatus = { PENDING: 'pending' };
const ConnectionStatus = MatchStatus;

// Check if user has a rentmate profile
export const checkRentmateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    const profile = await RentmateProfile.findOne({
      where: { userId },
      attributes: ['id', 'displayName', 'status', 'verificationStatus', 'profilePhoto', 'createdAt'],
    });

    return res.json({
      success: true,
      hasProfile: !!profile,
      profile: profile || null,
    });
  } catch (error) {
    logger.error('Error checking rentmate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to check rentmate profile',
    });
  }
};

// Create rentmate profile
export const createRentmateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    // Check if profile already exists
    const existingProfile = await RentmateProfile.findOne({ where: { userId } });
    if (existingProfile) {
      return res.status(400).json({
        success: false,
        message: 'Rentmate profile already exists',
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
      institution,
      course,
      phone,
      emergencyContact,
      emergencyContactName,
      preferredLocations,
      currentCity,
      state,
      budgetMin,
      budgetMax,
      roomType,
      moveInDate,
      stayDuration,
      lifestyle,
      foodPreference,
      smokingPreference,
      drinkingPreference,
      petsAllowed,
      guestsAllowed,
      cleanliness,
      noiseLevel,
      workFromHome,
      bio,
      hobbies,
      languages,
      profilePhoto,
      idType,
      idNumber,
      showPhone,
      showEmail,
      showExactLocation,
      preferredGender,
      preferredAgeMin,
      preferredAgeMax,
    } = req.body;

    // Validate required fields
    if (!displayName || !age || !gender || !occupation || !phone || !currentCity || !state || !budgetMin || !budgetMax) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    // Create profile
    const profile = await RentmateProfile.create({
      userId,
      displayName,
      age: parseInt(age),
      gender: gender as RentmateGender,
      occupation: occupation as RentmateOccupation,
      institution,
      course,
      phone,
      emergencyContact,
      emergencyContactName,
      preferredLocations: preferredLocations || [],
      currentCity,
      state,
      budgetMin: parseFloat(budgetMin),
      budgetMax: parseFloat(budgetMax),
      roomType: roomType as RoomType || RoomType.ANY,
      moveInDate: moveInDate ? new Date(moveInDate) : undefined,
      stayDuration,
      lifestyle: lifestyle as RentmateLifestyle || RentmateLifestyle.FLEXIBLE,
      foodPreference: foodPreference as RentmateFoodPreference || RentmateFoodPreference.ANY,
      smokingPreference: smokingPreference as RentmateSmokingPreference || RentmateSmokingPreference.NO_PREFERENCE,
      drinkingPreference: drinkingPreference as RentmateDrinkingPreference || RentmateDrinkingPreference.NO_PREFERENCE,
      petsAllowed: petsAllowed || false,
      guestsAllowed: guestsAllowed !== false,
      cleanliness: cleanliness || 3,
      noiseLevel: noiseLevel || 3,
      workFromHome: workFromHome || false,
      bio,
      hobbies: hobbies || [],
      languages: languages || ['English', 'Hindi'],
      profilePhoto,
      idType,
      idNumber,
      showPhone: showPhone || false,
      showEmail: showEmail || false,
      showExactLocation: showExactLocation || false,
      preferredGender: preferredGender as RentmateGender || RentmateGender.ANY,
      preferredAgeMin: preferredAgeMin || 18,
      preferredAgeMax: preferredAgeMax || 35,
      status: RentmateProfileStatus.ACTIVE,
      verificationStatus: RentmateVerificationStatus.PENDING,
    });

    logger.info(`Rentmate profile created for user ${userId}`);

    return res.status(201).json({
      success: true,
      message: 'Rentmate profile created successfully',
      profile,
    });
  } catch (error) {
    logger.error('Error creating rentmate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create rentmate profile',
    });
  }
};

// Get own rentmate profile
export const getMyRentmateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const profile = await RentmateProfile.findOne({
      where: { userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email'],
        },
      ],
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Rentmate profile not found',
      });
    }

    // Update last active
    await profile.update({ lastActive: new Date() });

    return res.json({
      success: true,
      profile,
    });
  } catch (error) {
    logger.error('Error fetching rentmate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch rentmate profile',
    });
  }
};

// Update rentmate profile
export const updateRentmateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const profile = await RentmateProfile.findOne({ where: { userId } });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Rentmate profile not found',
      });
    }

    const allowedFields = [
      'displayName', 'age', 'gender', 'occupation', 'institution', 'course',
      'phone', 'emergencyContact', 'emergencyContactName', 'preferredLocations',
      'currentCity', 'state', 'budgetMin', 'budgetMax', 'roomType', 'moveInDate',
      'stayDuration', 'lifestyle', 'foodPreference', 'smokingPreference',
      'drinkingPreference', 'petsAllowed', 'guestsAllowed', 'cleanliness',
      'noiseLevel', 'workFromHome', 'bio', 'hobbies', 'languages', 'profilePhoto',
      'additionalPhotos', 'showPhone', 'showEmail', 'showExactLocation',
      'preferredGender', 'preferredAgeMin', 'preferredAgeMax', 'status'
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
    logger.error('Error updating rentmate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update rentmate profile',
    });
  }
};

// Search rentmates
export const searchRentmates = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    
    const {
      city,
      state,
      gender,
      occupation,
      budgetMin,
      budgetMax,
      roomType,
      lifestyle,
      foodPreference,
      smokingPreference,
      drinkingPreference,
      ageMin,
      ageMax,
      page = 1,
      limit = 12,
    } = req.query;

    // Build filter
    const where: any = {
      status: RentmateProfileStatus.ACTIVE,
    };

    // Exclude own profile
    if (userId) {
      where.userId = { [Op.ne]: userId };
    }

    if (city) {
      where.currentCity = { [Op.iLike]: `%${city}%` };
    }

    if (state) {
      where.state = { [Op.iLike]: `%${state}%` };
    }

    if (gender && gender !== 'any') {
      where.gender = gender;
    }

    if (occupation) {
      where.occupation = occupation;
    }

    if (budgetMin) {
      where.budgetMax = { [Op.gte]: parseFloat(budgetMin as string) };
    }

    if (budgetMax) {
      where.budgetMin = { [Op.lte]: parseFloat(budgetMax as string) };
    }

    if (roomType && roomType !== 'any') {
      where.roomType = roomType;
    }

    if (lifestyle) {
      where.lifestyle = lifestyle;
    }

    if (foodPreference && foodPreference !== 'any') {
      where.foodPreference = foodPreference;
    }

    if (smokingPreference && smokingPreference !== 'no_preference') {
      where.smokingPreference = smokingPreference;
    }

    if (drinkingPreference && drinkingPreference !== 'no_preference') {
      where.drinkingPreference = drinkingPreference;
    }

    if (ageMin) {
      where.age = { ...where.age, [Op.gte]: parseInt(ageMin as string) };
    }

    if (ageMax) {
      where.age = { ...where.age, [Op.lte]: parseInt(ageMax as string) };
    }

    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    const { rows: profiles, count: total } = await RentmateProfile.findAndCountAll({
      where,
      attributes: {
        exclude: ['idNumber', 'idType', 'emergencyContact', 'emergencyContactName'],
      },
      order: [['lastActive', 'DESC'], ['createdAt', 'DESC']],
      limit: parseInt(limit as string),
      offset,
    });

    // Apply privacy settings - hide contact info if not allowed
    const sanitizedProfiles = profiles.map((profile) => {
      const p = profile.toJSON() as any;
      if (!p.showPhone) delete p.phone;
      if (!p.showExactLocation) {
        p.preferredLocations = [];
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
    logger.error('Error searching rentmates:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to search rentmates',
    });
  }
};

// Get rentmate profile by ID
export const getRentmateProfileById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;

    const profile = await RentmateProfile.findByPk(id, {
      attributes: {
        exclude: ['idNumber', 'idType'],
      },
    });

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
    if (!profileData.showPhone && profile.userId !== userId) {
      delete profileData.phone;
    }
    if (!profileData.showEmail && profile.userId !== userId) {
      delete profileData.email;
    }
    if (!profileData.showExactLocation && profile.userId !== userId) {
      profileData.preferredLocations = [];
    }

    // Check connection status if user is authenticated
    let connectionStatus = null;
    if (userId) {
      const myProfile = await RentmateProfile.findOne({ where: { userId } });
      if (myProfile) {
        const connection = await RentmateConnection.findOne({
          where: {
            [Op.or]: [
              { senderId: myProfile.id, receiverId: id },
              { senderId: id, receiverId: myProfile.id },
            ],
          },
        });
        if (connection) {
          connectionStatus = {
            status: connection.status,
            isSender: connection.senderId === myProfile.id,
          };
        }
      }
    }

    return res.json({
      success: true,
      profile: profileData,
      connectionStatus,
    });
  } catch (error) {
    logger.error('Error fetching rentmate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
    });
  }
};

// Send connection request
export const sendConnectionRequest = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { receiverId, message } = req.body;

    // Get sender's profile
    const senderProfile = await RentmateProfile.findOne({ where: { userId } });
    if (!senderProfile) {
      return res.status(400).json({
        success: false,
        message: 'You need a rentmate profile to send connection requests',
      });
    }

    // Get receiver's profile
    const receiverProfile = await RentmateProfile.findByPk(receiverId);
    if (!receiverProfile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    // Check if connection already exists
    const existingConnection = await RentmateConnection.findOne({
      where: {
        [Op.or]: [
          { senderId: senderProfile.id, receiverId: receiverId },
          { senderId: receiverId, receiverId: senderProfile.id },
        ],
      },
    });

    if (existingConnection) {
      return res.status(400).json({
        success: false,
        message: 'Connection request already exists',
        status: existingConnection.status,
      });
    }

    // Create connection
    const connection = await RentmateConnection.create({
      senderId: senderProfile.id,
      receiverId: receiverId,
      message,
      status: ConnectionStatus.PENDING,
    });

    // Update stats
    await senderProfile.update({ connectionsSent: senderProfile.connectionsSent + 1 });
    await receiverProfile.update({ connectionsReceived: receiverProfile.connectionsReceived + 1 });

    logger.info(`Connection request sent from ${senderProfile.id} to ${receiverId}`);

    return res.status(201).json({
      success: true,
      message: 'Connection request sent successfully',
      connection,
    });
  } catch (error) {
    logger.error('Error sending connection request:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to send connection request',
    });
  }
};

// Respond to connection request
export const respondToConnection = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { connectionId } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    // Get user's profile
    const myProfile = await RentmateProfile.findOne({ where: { userId } });
    if (!myProfile) {
      return res.status(400).json({
        success: false,
        message: 'Rentmate profile not found',
      });
    }

    // Get connection
    const connection = await RentmateConnection.findByPk(connectionId);
    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found',
      });
    }

    // Check if user is the receiver
    if (connection.receiverId !== myProfile.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only respond to requests sent to you',
      });
    }

    // Check if already responded
    if (connection.status !== ConnectionStatus.PENDING) {
      return res.status(400).json({
        success: false,
        message: 'This request has already been responded to',
      });
    }

    // Update connection status
    const newStatus = action === 'accept' ? ConnectionStatus.ACCEPTED : ConnectionStatus.REJECTED;
    await connection.update({
      status: newStatus,
      respondedAt: new Date(),
    });

    return res.json({
      success: true,
      message: `Connection request ${action}ed`,
      connection,
    });
  } catch (error) {
    logger.error('Error responding to connection:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to respond to connection request',
    });
  }
};

// Get my connections
export const getMyConnections = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { status, type } = req.query; // type: 'sent' | 'received' | 'all'

    const myProfile = await RentmateProfile.findOne({ where: { userId } });
    if (!myProfile) {
      return res.status(400).json({
        success: false,
        message: 'Rentmate profile not found',
      });
    }

    const where: any = {};

    if (type === 'sent') {
      where.senderId = myProfile.id;
    } else if (type === 'received') {
      where.receiverId = myProfile.id;
    } else {
      where[Op.or] = [
        { senderId: myProfile.id },
        { receiverId: myProfile.id },
      ];
    }

    if (status) {
      where.status = status;
    }

    const connections = await RentmateConnection.findAll({
      where,
      include: [
        {
          model: RentmateProfile,
          as: 'sender',
          attributes: ['id', 'displayName', 'profilePhoto', 'currentCity', 'age', 'occupation'],
        },
        {
          model: RentmateProfile,
          as: 'receiver',
          attributes: ['id', 'displayName', 'profilePhoto', 'currentCity', 'age', 'occupation'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return res.json({
      success: true,
      connections,
      myProfileId: myProfile.id,
    });
  } catch (error) {
    logger.error('Error fetching connections:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch connections',
    });
  }
};

// Delete/Deactivate rentmate profile
export const deleteRentmateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const profile = await RentmateProfile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Rentmate profile not found',
      });
    }

    // Soft delete - set status to inactive
    await profile.update({ status: RentmateProfileStatus.INACTIVE });

    return res.json({
      success: true,
      message: 'Rentmate profile deactivated successfully',
    });
  } catch (error) {
    logger.error('Error deleting rentmate profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete rentmate profile',
    });
  }
};

// Get rentmate stats (for dashboard)
export const getRentmateStats = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const myProfile = await RentmateProfile.findOne({ where: { userId } });
    if (!myProfile) {
      return res.json({
        success: true,
        hasProfile: false,
      });
    }

    const pendingReceived = await RentmateConnection.count({
      where: {
        receiverId: myProfile.id,
        status: ConnectionStatus.PENDING,
      },
    });

    const acceptedConnections = await RentmateConnection.count({
      where: {
        [Op.or]: [
          { senderId: myProfile.id },
          { receiverId: myProfile.id },
        ],
        status: ConnectionStatus.ACCEPTED,
      },
    });

    return res.json({
      success: true,
      hasProfile: true,
      stats: {
        profileViews: myProfile.profileViews,
        pendingRequests: pendingReceived,
        acceptedConnections,
        connectionsSent: myProfile.connectionsSent,
        connectionsReceived: myProfile.connectionsReceived,
      },
    });
  } catch (error) {
    logger.error('Error fetching rentmate stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch stats',
    });
  }
};
