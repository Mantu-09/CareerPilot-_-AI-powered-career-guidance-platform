import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import User from '../models/User.model';
import { UserRole, UserStatus } from '../types';
import { logger } from '../utils/logger';

/**
 * Generate JWT Token
 */
const generateToken = (userId: string, role: UserRole, email: string): string => {
  const options: SignOptions = { expiresIn: '1h' };
  return jwt.sign(
    { userId, role, email },
    process.env.JWT_SECRET || 'your_jwt_secret',
    options
  );
};

/**
 * Generate Refresh Token
 */
const generateRefreshToken = (userId: string): string => {
  const options: SignOptions = { expiresIn: '7d' };
  return jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET || 'your_refresh_secret',
    options
  );
};

/**
 * Register New User
 * NOTE: Admin accounts CANNOT be created through registration.
 * Only super_admin can create admin/employee accounts via admin dashboard.
 */
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, phone, role: requestedRole } = req.body;

    // SECURITY: Block any attempt to register as admin role
    const adminRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.PLATFORM_ADMIN,
      UserRole.DEVELOPER,
      UserRole.SUPPORT,
      UserRole.CONTENT_MANAGER,
      UserRole.MODERATOR
    ];

    // Only allow student, parent, counselor, mentor roles via public registration (non-admin roles)
    const allowedPublicRoles = [UserRole.STUDENT, UserRole.PARENT, UserRole.COUNSELOR, UserRole.MENTOR];
    
    // Default to STUDENT if no role provided or if admin role attempted
    let role = UserRole.STUDENT;
    if (requestedRole && allowedPublicRoles.includes(requestedRole)) {
      role = requestedRole;
    } else if (requestedRole && adminRoles.includes(requestedRole)) {
      // Log the attempt and reject
      logger.warn(`Blocked attempt to register admin account: ${email} tried role: ${requestedRole}`);
      return res.status(403).json({
        success: false,
        message: 'Admin accounts cannot be created through registration. Contact platform administrator.',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Create new user with safe role
    const user = await User.create({
      email,
      password,
      phone,
      role,
      status: UserStatus.PENDING_VERIFICATION,
      emailVerified: false,
      phoneVerified: false,
    });

    // Generate tokens
    const token = generateToken(user.id, user.role, user.email);
    const refreshToken = generateRefreshToken(user.id);

    logger.info(`New user registered: ${email}`);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.toJSON(),
        token,
        refreshToken,
      },
    });
  } catch (error) {
    logger.error('Registration error:', error);
    next(error);
  }
};

/**
 * Login User
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Check if user is active
    if (user.status === UserStatus.SUSPENDED) {
      return res.status(403).json({
        success: false,
        message: 'Account has been suspended. Please contact support.',
      });
    }

    // Validate password
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    // Generate tokens
    const token = generateToken(user.id, user.role, user.email);
    const refreshToken = generateRefreshToken(user.id);

    logger.info(`User logged in: ${email}`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token,
        refreshToken,
      },
    });
  } catch (error) {
    logger.error('Login error:', error);
    next(error);
  }
};

/**
 * Refresh Token
 */
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET || 'your_refresh_secret'
    ) as { userId: string };

    // Find user
    const user = await User.findByPk(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      });
    }

    // Generate new tokens
    const newToken = generateToken(user.id, user.role, user.email);
    const newRefreshToken = generateRefreshToken(user.id);

    res.json({
      success: true,
      data: {
        token: newToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    logger.error('Refresh token error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token',
    });
  }
};

/**
 * Get Current User Profile
 */
export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user.toJSON(),
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    next(error);
  }
};

/**
 * Logout User (Client-side token removal)
 */
export const logout = async (req: Request, res: Response) => {
  logger.info(`User logged out: ${(req as any).user.userId}`);
  
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
};
