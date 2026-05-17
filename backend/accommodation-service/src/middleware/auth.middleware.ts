import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// ============================================
// Auth Middleware for Accommodation Service
// Verifies JWT tokens issued by auth-service
// ============================================

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: string;
    email: string;
  };
}

/**
 * JWT Authentication — verifies Bearer token from auth-service
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    const token = authHeader.substring(7);
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      console.error('❌ FATAL: JWT_SECRET not set in accommodation-service');
      return res.status(500).json({ success: false, message: 'Server configuration error' });
    }

    const decoded = jwt.verify(token, jwtSecret) as {
      userId: string;
      role: string;
      email: string;
    };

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
 * Optional auth — attaches user if token present, continues if not
 */
export const optionalAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const jwtSecret = process.env.JWT_SECRET;
      if (jwtSecret) {
        const decoded = jwt.verify(token, jwtSecret) as {
          userId: string;
          role: string;
          email: string;
        };
        (req as AuthRequest).user = {
          userId: decoded.userId,
          role: decoded.role,
          email: decoded.email,
        };
      }
    }
  } catch {
    // Token invalid — continue without auth
  }
  next();
};
