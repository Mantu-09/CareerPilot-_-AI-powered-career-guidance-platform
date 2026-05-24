import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthUser {
  userId: string;
  role: string;
  email: string;
}

/**
 * Strict authentication — rejects request if no valid token present.
 */
export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'careerpilot-jwt-secret-2024';
    const decoded = jwt.verify(token, secret) as any;
    (req as any).user = {
      userId: decoded.userId || decoded.id || decoded.sub,
      role: decoded.role,
      email: decoded.email,
    };
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

/**
 * Requires the authenticated user to have an admin-level role.
 * Must be used AFTER authenticateToken.
 */
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const adminRoles = ['super_admin', 'platform_admin', 'developer', 'content_manager'];
  const user = (req as any).user;

  if (!user || !adminRoles.includes(user.role)) {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }

  next();
};

/**
 * Optional authentication — attaches user to req if token is valid, but does not reject
 * the request if no token or invalid token is provided.
 */
export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (token) {
    try {
      const secret = process.env.JWT_SECRET || 'careerpilot-jwt-secret-2024';
      const decoded = jwt.verify(token, secret) as any;
      (req as any).user = {
        userId: decoded.userId || decoded.id || decoded.sub,
        role: decoded.role,
        email: decoded.email,
      };
    } catch {
      /* optional — ignore invalid token */
    }
  }

  next();
};
