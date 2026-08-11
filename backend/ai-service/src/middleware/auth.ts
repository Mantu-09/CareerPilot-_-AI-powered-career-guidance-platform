import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

/**
 * Lightweight JWT auth middleware for the AI service.
 *
 * Unlike the auth-service's full middleware, this does NOT call the database
 * to verify session version — it only validates the JWT signature and extracts
 * the user identity.  This avoids cross-service DB coupling while still
 * proving the token was issued by us.
 *
 * Sets both `req.userId` and `req.user` for backward-compatibility with
 * controller code that reads either form.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in.',
    });
  }

  const token = authHeader.substring(7);

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('FATAL: JWT_SECRET is not set');
    return res.status(500).json({ success: false, message: 'Server configuration error' });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as {
      userId: string;
      role: string;
      email: string;
    };

    // Set both formats so controller code works regardless of which it reads
    (req as any).userId = decoded.userId;
    (req as any).user = {
      userId: decoded.userId,
      role: decoded.role,
      email: decoded.email,
    };

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.',
    });
  }
}

/**
 * Admin authorization — must be used AFTER requireAuth.
 * Rejects requests from non-admin roles.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user;
  const adminRoles = ['admin', 'super_admin', 'platform_admin'];
  if (!user || !adminRoles.includes(user.role)) {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
}

/**
 * Optional auth — extracts user identity if a valid token is present,
 * but does NOT reject the request if no token or an invalid token is sent.
 * Use for endpoints that work for both anonymous and authenticated users
 * (e.g., /search, /similar).
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(); // anonymous — continue without user
  }

  const token = authHeader.substring(7);
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return next(); // can't verify — continue as anonymous
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as {
      userId: string;
      role: string;
      email: string;
    };

    (req as any).userId = decoded.userId;
    (req as any).user = {
      userId: decoded.userId,
      role: decoded.role,
      email: decoded.email,
    };
  } catch {
    // Invalid token — continue as anonymous, don't block
  }

  next();
}
