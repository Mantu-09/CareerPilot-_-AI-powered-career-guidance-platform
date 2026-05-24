import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/config';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as any;
    (req as any).user = {
      userId: decoded.userId || decoded.id || decoded.sub,
      role: decoded.role,
      email: decoded.email,
      name: decoded.name || decoded.firstName || decoded.email?.split('@')[0],
    };
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (token) {
    try {
      const decoded = jwt.verify(token, config.jwtSecret) as any;
      (req as any).user = {
        userId: decoded.userId || decoded.id || decoded.sub,
        role: decoded.role,
        email: decoded.email,
        name: decoded.name || decoded.firstName || decoded.email?.split('@')[0],
      };
    } catch { /* optional — ignore */ }
  }
  next();
};
