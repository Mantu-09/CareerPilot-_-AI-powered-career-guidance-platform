import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: string;
    email: string;
  };
}

/**
 * JWT Authentication middleware for study-planner-service.
 * Verifies Bearer token issued by auth-service.
 */
export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('❌ FATAL: JWT_SECRET not set in study-planner-service');
    res.status(500).json({ success: false, message: 'Server configuration error' });
    return;
  }

  try {
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, jwtSecret) as JwtPayload & {
      userId?: string;
      id?: string;
      role?: string;
      email?: string;
    };
    const userId = decoded.userId || decoded.id;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Invalid token payload' });
      return;
    }
    (req as AuthRequest).user = {
      userId,
      role: decoded.role || '',
      email: decoded.email || '',
    };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
