import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { Op } from 'sequelize';
import User from '../models/User.model';
import UserProfile from '../models/UserProfile.model';
import { TeacherApplication, CounselorApplication, PGOwnerApplication } from '../models';
import { UserRole, UserStatus } from '../types';
import { logger } from '../utils/logger';
import { verifyFirebaseToken, isFirebaseConfigured } from '../config/firebase-admin';
import { ensureConnection } from '../config/database';
import { canSendEmail, sendPasswordResetEmail } from '../services/email.service';

const PASSWORD_RESET_EXPIRY_MS = 60 * 60 * 1000;

const hashToken = (value: string): string =>
  crypto.createHash('sha256').update(value).digest('hex');


const normalizeEmail = (email: string): string => email.trim().toLowerCase();

/**
 * Generate JWT Token
 */
const generateToken = (userId: string, role: UserRole, email: string, sessionVersion: number): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET environment variable is not set');
  const options: SignOptions = { expiresIn: '15m' }; // Short-lived — refreshed via HttpOnly cookie
  return jwt.sign({ userId, role, email, sessionVersion }, secret, options);
};

/**
 * Generate Refresh Token
 */
const generateRefreshToken = (userId: string, sessionVersion: number): string => {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new Error('JWT_REFRESH_SECRET environment variable is not set');
  // 7-day sliding expiry: each refresh call rotates this token,
  // so the user stays logged in as long as they are active at least once/week.
  const options: SignOptions = { expiresIn: '7d' };
  return jwt.sign({ userId, sessionVersion }, secret, options);
};

/**
 * Set the refresh token as an HttpOnly cookie.
 * SameSite=none + Secure=true required for cross-origin (frontend on different domain than backend).
 */
const setRefreshCookie = (res: Response, refreshToken: string): void => {
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,                                     // JS cannot read this cookie
    secure: true,                                       // HTTPS only
    sameSite: 'none',                                   // Required for cross-origin requests
    maxAge: 7 * 24 * 60 * 60 * 1000,                   // 7 days — matches inactivity policy
    path: '/',
  });
};

/**
 * Clear the refresh token cookie on logout.
 */
const clearRefreshCookie = (res: Response): void => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
  });
};

/**
 * Register New User
 * NOTE: Admin accounts CANNOT be created through registration.
 * Only super_admin can create admin/employee accounts via admin dashboard.
 */
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, phone, role: requestedRole, firstName, lastName } = req.body;
    const normalizedEmail = normalizeEmail(email);

    // Ensure DB connection is alive (handles Render cold-start stale pools)
    await ensureConnection();

    // SECURITY: Block any attempt to register as admin role
    const adminRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.PLATFORM_ADMIN,
      UserRole.DEVELOPER,
      UserRole.SUPPORT,
      UserRole.CONTENT_MANAGER,
      UserRole.MODERATOR
    ];

    // Only allow student, parent, counselor, mentor, teacher, pg_owner roles via public registration (non-admin roles)
    const allowedPublicRoles = [UserRole.STUDENT, UserRole.PARENT, UserRole.COUNSELOR, UserRole.MENTOR, UserRole.TEACHER, UserRole.PG_OWNER];
    
    // Default to STUDENT if no role provided or if admin role attempted
    let role = UserRole.STUDENT;
    if (requestedRole && allowedPublicRoles.includes(requestedRole)) {
      role = requestedRole;
    } else if (requestedRole && adminRoles.includes(requestedRole)) {
      // Log the attempt and reject
      logger.warn(`Blocked attempt to register admin account: ${normalizedEmail} tried role: ${requestedRole}`);
      return res.status(403).json({
        success: false,
        message: 'Admin accounts cannot be created through registration. Contact platform administrator.',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Normalize phone - treat empty string as null
    const normalizedPhone = phone && phone.trim() !== '' ? phone.trim() : null;

    // Create new user with safe role
    const user = await User.create({
      email: normalizedEmail,
      password,
      phone: normalizedPhone,
      role,
      status: UserStatus.PENDING_VERIFICATION,
      emailVerified: false,
      phoneVerified: false,
    });

    // Create user profile with firstName and lastName if provided
    if (firstName || lastName) {
      await UserProfile.create({
        userId: user.id,
        firstName: firstName || '',
        lastName: lastName || '',
        country: 'India', // Default country
      });
    }

    // Generate tokens
    const token = generateToken(user.id, user.role, user.email, user.sessionVersion);
    const refreshToken = generateRefreshToken(user.id, user.sessionVersion);

    // Set refresh token as HttpOnly cookie (works when frontend and backend share same domain)
    setRefreshCookie(res, refreshToken);

    logger.info(`New user registered: ${normalizedEmail}`);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          ...user.toJSON(),
          firstName: firstName || '',
          lastName: lastName || '',
        },
        token,          // Short-lived access token (15 min)
        refreshToken,   // 7-day refresh token — stored in localStorage by the SPA
                        // because cross-origin HttpOnly cookies are blocked by browsers
      },
    });
  } catch (error: any) {
    logger.error('Registration error:', error.message || error);
    logger.error('Error details:', JSON.stringify(error.errors || [], null, 2));
    
    // Handle unique constraint errors (duplicate email or phone)
    if (error.name === 'SequelizeUniqueConstraintError') {
      const field = error.errors?.[0]?.path || 'field';
      const message = field === 'phone' 
        ? 'This phone number is already registered' 
        : field === 'email' 
          ? 'This email is already registered'
          : 'This value is already in use';
      return res.status(400).json({
        success: false,
        message,
      });
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors?.map((e: any) => e.message).join(', ') || 'Validation failed';
      return res.status(400).json({
        success: false,
        message: messages,
      });
    }

    // Handle database connection / timeout errors
    const isConnectionError =
      error.name === 'SequelizeConnectionError' ||
      error.name === 'SequelizeConnectionAcquireTimeoutError' ||
      error.name === 'SequelizeConnectionRefusedError' ||
      error.name === 'SequelizeHostNotFoundError' ||
      error.name === 'SequelizeConnectionTimedOutError' ||
      (error.message && error.message.includes('timeout'));

    if (isConnectionError) {
      return res.status(503).json({
        success: false,
        message: 'Service is temporarily unavailable. Please try again in a moment.',
      });
    }
    
    next(error);
  }
};

/**
 * Login User
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);

    // Ensure DB connection is alive (handles Render cold-start stale pools)
    await ensureConnection();

    // Find user by email
    const user = await User.findOne({ where: { email: normalizedEmail } });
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

    if (user.status === UserStatus.INACTIVE) {
      return res.status(403).json({
        success: false,
        message: 'Account is inactive. Please contact support to reactivate.',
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

    // Get user profile if exists
    const userProfile = await UserProfile.findOne({ where: { userId: user.id } });

    // Generate tokens
    const token = generateToken(user.id, user.role, user.email, user.sessionVersion);
    const refreshToken = generateRefreshToken(user.id, user.sessionVersion);

    // Set refresh token as HttpOnly cookie (works if same-origin or cookie-sharing allowed)
    setRefreshCookie(res, refreshToken);

    logger.info(`User logged in: ${normalizedEmail}`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          ...user.toJSON(),
          firstName: userProfile?.firstName || '',
          lastName: userProfile?.lastName || '',
        },
        token,          // Short-lived access token (15 min)
        refreshToken,   // 7-day refresh token — stored in localStorage by the SPA
                        // because cross-origin HttpOnly cookies are blocked in modern browsers
      },
    });
  } catch (error: any) {
    logger.error('Login error:', error);

    // Handle database connection / timeout errors with a user-friendly message
    const isConnectionError =
      error.name === 'SequelizeConnectionError' ||
      error.name === 'SequelizeConnectionAcquireTimeoutError' ||
      error.name === 'SequelizeConnectionRefusedError' ||
      error.name === 'SequelizeHostNotFoundError' ||
      error.name === 'SequelizeConnectionTimedOutError' ||
      (error.message && error.message.includes('timeout'));

    if (isConnectionError) {
      return res.status(503).json({
        success: false,
        message: 'Service is temporarily unavailable. Please try again in a moment.',
      });
    }

    next(error);
  }
};

/**
 * Refresh Token
 * Accepts refresh token from:
 *   1. Request body { refreshToken: "..." }  — primary path for cross-origin SPAs
 *   2. HttpOnly cookie                        — fallback for same-origin / mobile
 */
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Prefer body over cookie — cross-origin SPAs cannot send cookies cross-domain
    const token = req.body?.refreshToken || req.cookies?.refreshToken;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
    }

    const refreshSecret = process.env.JWT_REFRESH_SECRET;
    if (!refreshSecret) {
      logger.error('JWT_REFRESH_SECRET is not configured');
      return res.status(500).json({
        success: false,
        message: 'Server configuration error',
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(
      token,
      refreshSecret
    ) as { userId: string; sessionVersion?: number };

    // Ensure DB connection is alive
    await ensureConnection();

    // Find user
    const user = await User.findByPk(decoded.userId);
    if (!user || decoded.sessionVersion !== user.sessionVersion) {
      clearRefreshCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      });
    }

    // Generate new tokens (rotate refresh token on each use — sliding expiry)
    const newAccessToken = generateToken(user.id, user.role, user.email, user.sessionVersion);
    const newRefreshToken = generateRefreshToken(user.id, user.sessionVersion);

    // Rotate cookie (works for same-origin setups)
    setRefreshCookie(res, newRefreshToken);

    res.json({
      success: true,
      data: {
        token: newAccessToken,
        refreshToken: newRefreshToken, // Also return in body for cross-origin SPAs
      },
    });
  } catch (error) {
    logger.error('Refresh token error:', error);
    clearRefreshCookie(res);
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

    // Get user profile if exists
    const userProfile = await UserProfile.findOne({ where: { userId } });

    // Get teacher application status if user is a teacher
    let teacherVerified = false;
    let teacherApplicationStatus: string | null = null;
    
    if (user.role === 'teacher') {
      const teacherApplication = await TeacherApplication.findOne({ 
        where: { userId },
        order: [['createdAt', 'DESC']]
      });
      
      if (teacherApplication) {
        teacherApplicationStatus = teacherApplication.status;
        teacherVerified = teacherApplication.status === 'approved';
      }
    }

    // Get counselor application status if user is a counselor
    let counselorVerified = false;
    let counselorApplicationStatus: string | null = null;
    
    if (user.role === 'counselor') {
      const counselorApplication = await CounselorApplication.findOne({ 
        where: { userId },
        order: [['createdAt', 'DESC']]
      });
      
      if (counselorApplication) {
        counselorApplicationStatus = counselorApplication.status;
        counselorVerified = counselorApplication.status === 'approved';
      }
    }

    // Get PG owner application status if user is a pg_owner
    let pgOwnerVerified = false;
    let pgOwnerApplicationStatus: string | null = null;
    
    if (user.role === 'pg_owner') {
      const pgOwnerApplication = await PGOwnerApplication.findOne({ 
        where: { userId },
        order: [['createdAt', 'DESC']]
      });
      
      if (pgOwnerApplication) {
        pgOwnerApplicationStatus = pgOwnerApplication.status;
        pgOwnerVerified = pgOwnerApplication.status === 'approved';
      }
    }

    res.json({
      success: true,
      data: {
        user: {
          ...user.toJSON(),
          firstName: userProfile?.firstName || '',
          lastName: userProfile?.lastName || '',
          profile: userProfile?.toJSON() || null,
          teacherVerified,
          teacherApplicationStatus,
          counselorVerified,
          counselorApplicationStatus,
          pgOwnerVerified,
          pgOwnerApplicationStatus,
        },
      },
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    next(error);
  }
};

/**
 * Initiate password reset.
 * In development, the raw token is returned to make the workflow testable without an email provider.
 */
export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const normalizedEmail = normalizeEmail(req.body.email);
    await ensureConnection();

    const user = await User.findOne({ where: { email: normalizedEmail } });
    const successResponse: Record<string, unknown> = {
      success: true,
      message: 'If an account with that email exists, a password reset link has been generated.',
    };

    if (!user) {
      return res.json(successResponse);
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const frontendBaseUrl = process.env.FRONTEND_URL || process.env.CORS_ORIGIN?.split(',')[0]?.trim() || 'http://localhost:3000';
    const resetUrl = `${frontendBaseUrl}/reset-password?token=${rawToken}`;

    await user.update({
      passwordResetToken: hashToken(rawToken),
      passwordResetExpiry: new Date(Date.now() + PASSWORD_RESET_EXPIRY_MS),
    });

    if (canSendEmail()) {
      await sendPasswordResetEmail(normalizedEmail, resetUrl);
    } else if (process.env.NODE_ENV === 'production') {
      logger.error('Password reset email requested but SMTP is not configured in production');
    }

    logger.info(`Password reset requested for ${normalizedEmail}`);

    if (process.env.NODE_ENV !== 'production' && !canSendEmail()) {
      successResponse.data = {
        devResetToken: rawToken,
        devResetUrl: resetUrl,
        expiresInMinutes: PASSWORD_RESET_EXPIRY_MS / 60000,
      };
    }

    return res.json(successResponse);
  } catch (error) {
    logger.error('Forgot password error:', error);
    next(error);
  }
};

/**
 * Reset password using a one-time token.
 */
export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, password } = req.body;
    await ensureConnection();

    const user = await User.findOne({
      where: {
        passwordResetToken: hashToken(token),
        passwordResetExpiry: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Reset token is invalid or has expired',
      });
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpiry = undefined;
    user.sessionVersion += 1;
    await user.save();

    logger.info(`Password reset completed for ${user.email}`);

    res.json({
      success: true,
      message: 'Password reset successful. Please sign in with your new password.',
    });
  } catch (error) {
    logger.error('Reset password error:', error);
    next(error);
  }
};

/**
 * Check whether the current bearer token is still part of an active session.
 */
export const getSessionStatus = async (req: Request, res: Response) => {
  const authUser = (req as any).user;

  res.json({
    success: true,
    data: {
      userId: authUser.userId,
      role: authUser.role,
      email: authUser.email,
    },
  });
};

/**
 * Logout User and invalidate all currently issued tokens for that user.
 */
export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    await ensureConnection();

    const user = await User.findByPk(userId);
    if (!user) {
      clearRefreshCookie(res);
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Invalidate all tokens by bumping sessionVersion
    user.sessionVersion += 1;
    await user.save();

    // Clear the HttpOnly refresh token cookie
    clearRefreshCookie(res);

    logger.info(`User logged out and session invalidated: ${userId}`);

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    logger.error('Logout error:', error);
    next(error);
  }
};

/**
 * Google Sign-In / Sign-Up
 * ─────────────────────────
 * Accepts a Firebase ID token from the Google Sign-In popup.
 * Verifies the token with Firebase Admin SDK, then:
 *   - If user exists (by email) → log them in
 *   - If new user → create account + profile → log them in
 * Returns our own JWT (not Firebase token) so the rest of the app works unchanged.
 */
export interface GoogleSignInDeps {
  isConfigured?: () => boolean;
  verifyToken?: (idToken: string) => Promise<any>;
  ensureDb?: () => Promise<void>;
}

export const handleGoogleSignIn = async (
  req: Request,
  res: Response,
  next: NextFunction,
  deps: GoogleSignInDeps = {}
) => {
  try {
    const checkFirebase = deps.isConfigured ?? isFirebaseConfigured;
    const verifyTokenFn = deps.verifyToken ?? verifyFirebaseToken;
    const ensureDbFn = deps.ensureDb ?? ensureConnection;
    const { idToken, ageConfirmed, over16 } = req.body;

    if (!idToken) {
      return res.status(400).json({ success: false, message: 'Firebase ID token is required' });
    }

    if (!checkFirebase()) {
      logger.error('[GoogleSignIn] FIREBASE ADMIN NOT CONFIGURED — FIREBASE_SERVICE_ACCOUNT_BASE64 or FIREBASE_SERVICE_ACCOUNT_PATH is missing or invalid.');
      return res.status(503).json({
        success: false,
        message: 'Google Sign-In is temporarily unavailable. Please try again later or use email/password.',
      });
    }

    // Verify the Firebase ID token
    const tokenPreview = idToken.substring(0, 20) + '...';
    logger.info(`[GoogleSignIn] Verifying Firebase ID token (starts with: ${tokenPreview})`);
    const decoded = await verifyTokenFn(idToken);
    if (!decoded) {
      logger.error(`[GoogleSignIn] Token verification returned null for token starting with: ${tokenPreview}`);
      return res.status(401).json({
        success: false,
        message: 'Google sign-in verification failed. Please try signing in again.',
      });
    }

    const email = decoded.email;
    if (!email) {
      return res.status(400).json({ success: false, message: 'No email found in Google account' });
    }

    // Extract user info from Firebase token
    const firebaseName = decoded.name || '';
    const firebasePicture = decoded.picture || '';
    const nameParts = firebaseName.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    const phoneFromGoogle = decoded.phone_number || undefined;

    const normalizedEmail = normalizeEmail(email);
    logger.info(`[GoogleSignIn] Firebase token verified for: ${normalizedEmail}`);

    // Ensure DB connection is alive (handles Render cold-start stale pools)
    await ensureDbFn();
    logger.info('[GoogleSignIn] DB connection confirmed');

    let user = await User.findOne({ where: { email: normalizedEmail } });
    let isNewUser = false;

    if (user) {
      // ── Existing user: check account status ──
      logger.info(`[GoogleSignIn] Existing user found: ${user.id}`);
      if (user.status === UserStatus.SUSPENDED) {
        return res.status(403).json({
          success: false,
          message: 'Account has been suspended. Please contact support.',
        });
      }

      // Mark email as verified (they logged in with Google — email is confirmed)
      if (!user.emailVerified) {
        await user.update({ emailVerified: true });
      }

      // Update last login
      user.lastLoginAt = new Date();
      await user.save();
    } else {
      // ── New user: enforce explicit 16+ age confirmation before account creation ──
      const hasAgeConfirmation =
        ageConfirmed === true || ageConfirmed === 'true' || over16 === true || over16 === 'true';
      if (!hasAgeConfirmation) {
        logger.info(`[GoogleSignIn] New Google account requires 16+ confirmation before creation: ${normalizedEmail}`);
        return res.status(403).json({
          success: false,
          code: 'AGE_CONFIRMATION_REQUIRED',
          requiresAgeConfirmation: true,
          message: 'Please confirm that you are 16 years of age or older and agree to the Terms & Privacy Policy before creating an account.',
        });
      }

      // ── New user: auto-register after age confirmation ──
      isNewUser = true;
      logger.info(`[GoogleSignIn] Creating new user for: ${normalizedEmail}`);

      // Generate a strong random password (user won't need it — they login via Google)
      const randomPassword = crypto.randomBytes(32).toString('hex');

      user = await User.create({
        email: normalizedEmail,
        password: randomPassword,
        phone: phoneFromGoogle,
        role: UserRole.STUDENT, // Default role for Google sign-ups
        status: UserStatus.PENDING_VERIFICATION,
        emailVerified: true, // Google already verified the email
        phoneVerified: false,
      });
      logger.info(`[GoogleSignIn] User row created in public.users: ${user.id}`);

      // Create profile with Google info
      await UserProfile.create({
        userId: user.id,
        firstName,
        lastName,
        country: 'India',
        avatarUrl: firebasePicture || undefined,
      });
      logger.info(`[GoogleSignIn] UserProfile row created for: ${user.id}`);

      logger.info(`New user registered via Google: ${normalizedEmail}`);
    }

    // Get user profile
    const userProfile = await UserProfile.findOne({ where: { userId: user.id } });

    // If existing user profile has no avatar but Google has one, update it
    if (userProfile && !userProfile.avatarUrl && firebasePicture) {
      await userProfile.update({ avatarUrl: firebasePicture });
    }

    // Generate our JWT tokens
    const token = generateToken(user.id, user.role as UserRole, user.email, user.sessionVersion);
    const refreshTokenStr = generateRefreshToken(user.id, user.sessionVersion);

    // Set refresh token as HttpOnly cookie
    setRefreshCookie(res, refreshTokenStr);

    logger.info(`User signed in via Google: ${normalizedEmail} (${isNewUser ? 'new' : 'existing'})`);

    res.json({
      success: true,
      message: isNewUser ? 'Account created successfully with Google!' : 'Signed in with Google!',
      data: {
        user: {
          ...user.toJSON(),
          firstName: userProfile?.firstName || firstName,
          lastName: userProfile?.lastName || lastName,
        },
        token,
        refreshToken: refreshTokenStr, // Return in body — cross-origin cookies don't work
        isNewUser,
      },
    });
  } catch (error: any) {
    logger.error('[GoogleSignIn] Error:', error.message || error);
    logger.error('[GoogleSignIn] Error details:', JSON.stringify(error.errors || [], null, 2));

    // Handle database connection / timeout errors with a user-friendly message
    const isConnectionError =
      error.name === 'SequelizeConnectionError' ||
      error.name === 'SequelizeConnectionAcquireTimeoutError' ||
      error.name === 'SequelizeConnectionRefusedError' ||
      error.name === 'SequelizeHostNotFoundError' ||
      error.name === 'SequelizeConnectionTimedOutError' ||
      (error.message && error.message.includes('timeout'));

    if (isConnectionError) {
      return res.status(503).json({
        success: false,
        message: 'Service is temporarily unavailable. Please try again in a moment.',
      });
    }

    // Handle unique constraint errors (race condition: user created between check and insert)
    if (error.name === 'SequelizeUniqueConstraintError') {
      const field = error.errors?.[0]?.path || 'field';
      logger.warn(`[GoogleSignIn] Unique constraint violation on ${field} — retrying as login`);
      // User was likely created in a concurrent request; treat as existing user
      return res.status(409).json({
        success: false,
        message: 'Account already exists. Please try signing in again.',
      });
    }

    next(error);
  }
};

export const googleSignIn = (req: Request, res: Response, next: NextFunction) =>
  handleGoogleSignIn(req, res, next);

/**
 * Submit Teacher Application for Verification
 */
export const submitTeacherApplication = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    
    const {
      firstName,
      lastName,
      phone,
      city,
      state,
      coachingName,
      qualifications,
      institution,
      experience,
      subjects,
      grades,
      teachingMode,
      availability,
      hourlyRate,
      bio
    } = req.body;

    // Find user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if user is a teacher role
    if (user.role !== UserRole.TEACHER && user.role !== 'teacher_pending') {
      return res.status(403).json({
        success: false,
        message: 'Only teachers can submit applications',
      });
    }

    // Check if application already exists
    const existingApplication = await TeacherApplication.findOne({ where: { userId } });
    if (existingApplication) {
      // Update existing application
      await existingApplication.update({
        name: `${firstName} ${lastName}`,
        phone: phone || user.phone,
        specializations: subjects ? (Array.isArray(subjects) ? subjects : JSON.parse(subjects)) : [],
        experience: parseInt(experience) || 0,
        education: qualifications || '',
        institution: institution || '',
        city: city || '',
        state: state || '',
        bio: bio || '',
        hourlyRate: parseFloat(hourlyRate) || 0,
        availability: teachingMode ? (Array.isArray(teachingMode) ? teachingMode : JSON.parse(teachingMode)) : [],
        status: 'pending',
      });

      return res.json({
        success: true,
        message: 'Teacher application updated successfully. Our team will review and verify your profile within 2-3 business days.',
        data: {
          applicationStatus: 'pending',
          applicationId: existingApplication.id,
        },
      });
    }

    // Generate unique application number
    const count = await TeacherApplication.count();
    const applicationNumber = `APP-T-${String(count + 1).padStart(5, '0')}`;

    // Parse array fields
    const parsedSubjects = subjects ? (Array.isArray(subjects) ? subjects : JSON.parse(subjects)) : [];
    const parsedGrades = grades ? (Array.isArray(grades) ? grades : JSON.parse(grades)) : [];
    const parsedTeachingMode = teachingMode ? (Array.isArray(teachingMode) ? teachingMode : JSON.parse(teachingMode)) : [];

    // Create teacher application record
    const application = await TeacherApplication.create({
      applicationNumber,
      userId,
      name: `${firstName} ${lastName}`,
      email: user.email,
      phone: phone || user.phone || '',
      coachingName: coachingName || '',
      specializations: parsedSubjects,
      experience: parseInt(experience) || 0,
      education: qualifications || '',
      institution: institution || '',
      city: city || '',
      state: state || '',
      bio: bio || '',
      hourlyRate: parseFloat(hourlyRate) || 0,
      certifications: parsedGrades,
      languages: ['English', 'Hindi'],
      availability: parsedTeachingMode,
      documents: {},
      status: 'pending',
    });

    // Update or create user profile
    let userProfile = await UserProfile.findOne({ where: { userId } });
    
    if (userProfile) {
      await userProfile.update({
        firstName: firstName || userProfile.firstName,
        lastName: lastName || userProfile.lastName,
        city: city || userProfile.city,
        state: state || userProfile.state,
      });
    } else {
      userProfile = await UserProfile.create({
        userId,
        firstName: firstName || '',
        lastName: lastName || '',
        city,
        state,
        country: 'India',
      });
    }

    // Update user status to pending verification
    await user.update({
      status: UserStatus.PENDING_VERIFICATION,
      phone: phone || user.phone,
    });

    // Log the application
    logger.info(`Teacher application submitted: ${user.email}, Application ID: ${application.id}`);

    res.json({
      success: true,
      message: 'Teacher application submitted successfully. Our team will review and verify your profile within 2-3 business days.',
      data: {
        applicationStatus: 'pending',
        applicationId: application.id,
        applicationNumber: application.applicationNumber,
        user: {
          ...user.toJSON(),
          firstName: userProfile.firstName,
          lastName: userProfile.lastName,
          teacherApplicationStatus: 'pending',
        },
      },
    });
  } catch (error) {
    logger.error('Teacher application error:', error);
    next(error);
  }
};

/**
 * Submit Counselor Application for Verification
 */
export const submitCounselorApplication = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    
    const {
      firstName,
      lastName,
      phone,
      city,
      state,
      qualifications,
      institution,
      experience,
      specializations,
      counselingTypes,
      sessionModes,
      availability,
      hourlyRate,
      bio,
      licenseNumber
    } = req.body;

    // Find user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if user is a counselor role
    if (user.role !== UserRole.COUNSELOR && user.role !== 'counselor_pending') {
      return res.status(403).json({
        success: false,
        message: 'Only counselors can submit applications',
      });
    }

    // Check if application already exists
    const existingApplication = await CounselorApplication.findOne({ where: { userId } });
    if (existingApplication) {
      // Update existing application
      await existingApplication.update({
        name: `${firstName} ${lastName}`,
        phone: phone || user.phone,
        specializations: specializations ? (Array.isArray(specializations) ? specializations : JSON.parse(specializations)) : [],
        counselingTypes: counselingTypes ? (Array.isArray(counselingTypes) ? counselingTypes : JSON.parse(counselingTypes)) : [],
        experience: parseInt(experience) || 0,
        education: qualifications || '',
        institution: institution || '',
        city: city || '',
        state: state || '',
        bio: bio || '',
        hourlyRate: parseFloat(hourlyRate) || 0,
        sessionModes: sessionModes ? (Array.isArray(sessionModes) ? sessionModes : JSON.parse(sessionModes)) : [],
        licenseNumber: licenseNumber || '',
        status: 'pending',
      });

      return res.json({
        success: true,
        message: 'Counselor application updated successfully. Our team will review and verify your profile within 2-3 business days.',
        data: {
          applicationStatus: 'pending',
          applicationId: existingApplication.id,
        },
      });
    }

    // Generate unique application number
    const count = await CounselorApplication.count();
    const applicationNumber = `APP-C-${String(count + 1).padStart(5, '0')}`;

    // Parse array fields
    const parsedSpecializations = specializations ? (Array.isArray(specializations) ? specializations : JSON.parse(specializations)) : [];
    const parsedCounselingTypes = counselingTypes ? (Array.isArray(counselingTypes) ? counselingTypes : JSON.parse(counselingTypes)) : [];
    const parsedSessionModes = sessionModes ? (Array.isArray(sessionModes) ? sessionModes : JSON.parse(sessionModes)) : [];

    // Create counselor application record
    const application = await CounselorApplication.create({
      applicationNumber,
      userId,
      name: `${firstName} ${lastName}`,
      email: user.email,
      phone: phone || user.phone || '',
      specializations: parsedSpecializations,
      counselingTypes: parsedCounselingTypes,
      experience: parseInt(experience) || 0,
      education: qualifications || '',
      institution: institution || '',
      city: city || '',
      state: state || '',
      bio: bio || '',
      hourlyRate: parseFloat(hourlyRate) || 0,
      certifications: [],
      languages: ['English', 'Hindi'],
      availability: parsedSessionModes,
      sessionModes: parsedSessionModes,
      documents: {},
      licenseNumber: licenseNumber || '',
      status: 'pending',
    });

    // Update or create user profile
    let userProfile = await UserProfile.findOne({ where: { userId } });
    
    if (userProfile) {
      await userProfile.update({
        firstName: firstName || userProfile.firstName,
        lastName: lastName || userProfile.lastName,
        city: city || userProfile.city,
        state: state || userProfile.state,
      });
    } else {
      userProfile = await UserProfile.create({
        userId,
        firstName: firstName || '',
        lastName: lastName || '',
        city,
        state,
        country: 'India',
      });
    }

    // Update user status to pending verification
    await user.update({
      status: UserStatus.PENDING_VERIFICATION,
      phone: phone || user.phone,
    });

    // Log the application
    logger.info(`Counselor application submitted: ${user.email}, Application ID: ${application.id}`);

    res.json({
      success: true,
      message: 'Counselor application submitted successfully. Our team will review and verify your profile within 2-3 business days.',
      data: {
        applicationStatus: 'pending',
        applicationId: application.id,
        applicationNumber: application.applicationNumber,
        user: {
          ...user.toJSON(),
          firstName: userProfile.firstName,
          lastName: userProfile.lastName,
          counselorApplicationStatus: 'pending',
        },
      },
    });
  } catch (error) {
    logger.error('Counselor application error:', error);
    next(error);
  }
};

/**
 * Submit PG Owner Application for Verification
 */
export const submitPGOwnerApplication = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    
    const {
      firstName,
      lastName,
      phone,
      pgName,
      pgType,
      propertyType,
      address,
      city,
      state,
      pincode,
      landmark,
      ownerAadhar,
      ownerPan,
      experience,
      totalRooms,
      availableRooms,
      amenities,
      foodIncluded,
      mealTypes,
      roomTypes,
      priceRangeMin,
      priceRangeMax,
      bio,
      rules,
      nearbyPlaces
    } = req.body;

    await ensureConnection();

    // Find user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Allow both pg_owner and pg_owner_pending roles
    const allowedRoles = [UserRole.PG_OWNER, 'pg_owner_pending'];
    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only PG owners can submit applications. Please register as a PG owner first.',
      });
    }

    // Validate required fields
    const missingFields: string[] = [];
    if (!pgName) missingFields.push('PG Name');
    if (!address) missingFields.push('Address');
    if (!city) missingFields.push('City');
    if (!state) missingFields.push('State');
    if (!pincode) missingFields.push('Pincode');
    if (!ownerAadhar) missingFields.push('Aadhar Number');
    if (!priceRangeMin || !priceRangeMax) missingFields.push('Price Range');
    if (!bio) missingFields.push('Description');
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Please fill in the required fields: ${missingFields.join(', ')}`,
      });
    }

    // Parse array fields safely
    const parsedAmenities  = amenities     ? (Array.isArray(amenities)     ? amenities     : JSON.parse(amenities))     : [];
    const parsedMealTypes  = mealTypes     ? (Array.isArray(mealTypes)     ? mealTypes     : JSON.parse(mealTypes))     : [];
    const parsedRoomTypes  = roomTypes     ? (Array.isArray(roomTypes)     ? roomTypes     : JSON.parse(roomTypes))     : [];
    const parsedRules      = rules         ? (Array.isArray(rules)         ? rules         : JSON.parse(rules))         : [];
    const parsedNearbyPlaces = nearbyPlaces ? (Array.isArray(nearbyPlaces) ? nearbyPlaces : JSON.parse(nearbyPlaces)) : [];

    // Check for existing application — update instead of creating a duplicate
    const existingApplication = await PGOwnerApplication.findOne({ where: { userId } });
    if (existingApplication) {
      await existingApplication.update({
        name: `${firstName} ${lastName}`,
        phone: phone || user.phone,
        pgName, pgType, propertyType, address, city, state, pincode, landmark,
        ownerAadhar, ownerPan,
        experience: parseInt(experience) || 0,
        totalRooms: parseInt(totalRooms) || 0,
        availableRooms: parseInt(availableRooms) || 0,
        amenities: parsedAmenities,
        foodIncluded: foodIncluded === true || foodIncluded === 'true',
        mealTypes: parsedMealTypes,
        roomTypes: parsedRoomTypes,
        priceRangeMin: parseFloat(priceRangeMin) || 0,
        priceRangeMax: parseFloat(priceRangeMax) || 0,
        bio: bio || '',
        rules: parsedRules,
        nearbyPlaces: parsedNearbyPlaces,
        status: 'pending',
      });

      return res.json({
        success: true,
        message: 'PG Owner application updated successfully. Our team will review your property within 2-3 business days.',
        data: { applicationStatus: 'pending', applicationId: existingApplication.id },
      });
    }

    // Generate unique application number with collision retry
    let applicationNumber = '';
    for (let attempt = 0; attempt < 5; attempt++) {
      const d = new Date();
      const yr = d.getFullYear().toString().slice(-2);
      const mo = (d.getMonth() + 1).toString().padStart(2, '0');
      const rnd = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
      applicationNumber = `PGO${yr}${mo}${rnd}`;
      const collision = await PGOwnerApplication.findOne({ where: { applicationNumber } });
      if (!collision) break;
    }

    // Create PG owner application record
    const application = await PGOwnerApplication.create({
      applicationNumber,
      userId,
      name: `${firstName} ${lastName}`,
      email: user.email,
      phone: phone || user.phone || '',
      pgName, pgType, propertyType, address, city, state, pincode, landmark,
      ownerAadhar, ownerPan,
      experience: parseInt(experience) || 0,
      totalRooms: parseInt(totalRooms) || 0,
      availableRooms: parseInt(availableRooms) || 0,
      amenities: parsedAmenities,
      foodIncluded: foodIncluded === true || foodIncluded === 'true',
      mealTypes: parsedMealTypes,
      roomTypes: parsedRoomTypes,
      priceRangeMin: parseFloat(priceRangeMin) || 0,
      priceRangeMax: parseFloat(priceRangeMax) || 0,
      bio: bio || '',
      rules: parsedRules,
      nearbyPlaces: parsedNearbyPlaces,
      documents: {},
      status: 'pending',
    });

    // Update or create user profile
    let userProfile = await UserProfile.findOne({ where: { userId } });
    if (userProfile) {
      await userProfile.update({
        firstName: firstName || userProfile.firstName,
        lastName: lastName || userProfile.lastName,
        city: city || userProfile.city,
        state: state || userProfile.state,
      });
    } else {
      userProfile = await UserProfile.create({
        userId, firstName: firstName || '', lastName: lastName || '',
        city, state, country: 'India',
      });
    }

    // Update user status
    await user.update({ status: UserStatus.PENDING_VERIFICATION, phone: phone || user.phone });

    logger.info(`PG Owner application submitted: ${user.email}, Application ID: ${application.id}`);

    return res.json({
      success: true,
      message: 'PG Owner application submitted successfully. Our team will review your property within 2-3 business days.',
      data: {
        applicationStatus: 'pending',
        applicationId: application.id,
        applicationNumber: application.applicationNumber,
        user: {
          ...user.toJSON(),
          firstName: userProfile.firstName,
          lastName: userProfile.lastName,
          pgOwnerApplicationStatus: 'pending',
        },
      },
    });
  } catch (error: any) {
    logger.error('PG Owner application error:', error.message || error);
    logger.error('PG Owner application details:', JSON.stringify(error.errors || [], null, 2));

    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors?.map((e: any) => e.message).join(', ') || 'Validation failed';
      return res.status(400).json({ success: false, message: messages });
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ success: false, message: 'Application already submitted. Please refresh and try again.' });
    }

    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit application. Please try again.',
    });
  }
};
