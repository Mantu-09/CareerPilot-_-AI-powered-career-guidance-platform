import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.model';
import { UserRole } from '../types';

/**
 * Extended Request Interface with user data
 */
export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: UserRole;
    email: string;
  };
}

/**
 * Authentication Middleware
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    const token = authHeader.substring(7);

    // Verify token — NEVER use a hardcoded fallback in production
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error('❌ FATAL: JWT_SECRET environment variable is not set');
      return res.status(500).json({ success: false, message: 'Server configuration error' });
    }

    const decoded = jwt.verify(
      token,
      jwtSecret
    ) as { userId: string; role: UserRole; email: string; sessionVersion?: number };

    const user = await User.findByPk(decoded.userId);
    const userSessionVersion = user ? (user.sessionVersion ?? user.getDataValue('sessionVersion')) : null;
    if (!user || decoded.sessionVersion !== userSessionVersion) {
      return res.status(401).json({
        success: false,
        message: 'Session is no longer valid. Please sign in again.',
      });
    }

    // Attach user to request
    (req as AuthRequest).user = {
      userId: decoded.userId,
      role: decoded.role,
      email: decoded.email,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
};

/**
 * Optional Authentication Middleware — attaches req.user when a valid Bearer
 * token is supplied, and continues anonymously otherwise.
 */
export const optionalAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const jwtSecret = process.env.JWT_SECRET;
      if (jwtSecret) {
        const decoded = jwt.verify(
          token,
          jwtSecret,
        ) as { userId: string; role: UserRole; email: string; sessionVersion?: number };
        const user = await User.findByPk(decoded.userId);
        const userSessionVersion = user ? (user.sessionVersion ?? user.getDataValue('sessionVersion')) : null;
        if (user && decoded.sessionVersion === userSessionVersion) {
          (req as AuthRequest).user = {
            userId: decoded.userId,
            role: decoded.role,
            email: decoded.email,
          };
        }
      }
    }
  } catch {
    // Invalid or expired optional token — continue as anonymous viewer
  }
  next();
};

/**
 * Role-based Authorization Middleware
 */
export const authorize = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as AuthRequest).user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    if (!roles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
      });
    }

    next();
  };
};
