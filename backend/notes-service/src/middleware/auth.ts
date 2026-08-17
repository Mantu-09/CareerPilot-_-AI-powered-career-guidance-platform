import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

if (!process.env.JWT_SECRET) {
  console.error('[FATAL] JWT_SECRET is not set. Notes-service cannot start securely.');
  process.exit(1);
}
const JWT_SECRET = process.env.JWT_SECRET as string;

export interface AuthUser {
  userId: string;
  role: string;
  email: string;
}

/**
 * Strict auth — 401 if missing/invalid token.
 * Also accepts ?token= query param for endpoints called from iframes
 * (iframes cannot set Authorization headers).
 */
export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  // Header takes priority; fall back to ?token= query param (for iframe PDF proxy)
  const token =
    (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null) ||
    (typeof req.query.token === 'string' ? req.query.token : null);

  if (!token) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as Record<string, unknown>;
    (req as Request & { user: AuthUser }).user = {
      userId: (decoded.userId || decoded.id || decoded.sub) as string,
      role: decoded.role as string,
      email: decoded.email as string,
    };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

/**
 * Optional auth — attaches user if valid token, continues regardless.
 */
export const optionalAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as Record<string, unknown>;
      (req as Request & { user?: AuthUser }).user = {
        userId: (decoded.userId || decoded.id || decoded.sub) as string,
        role: decoded.role as string,
        email: decoded.email as string,
      };
    } catch { /* optional — ignored */ }
  }
  next();
};

/** Requires admin role. Must be placed after authenticateToken. */
export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const adminRoles = ['admin', 'super_admin', 'platform_admin', 'developer', 'content_manager'];
  const user = (req as Request & { user?: AuthUser }).user;
  if (!user || !adminRoles.includes(user.role)) {
    res.status(403).json({ success: false, message: 'Admin access required' });
    return;
  }
  next();
};
