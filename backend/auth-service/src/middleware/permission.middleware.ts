import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import { Permission, hasPermission, UserRole } from '../types';

/**
 * Permission-based Authorization Middleware
 * Checks if the user's role has the required permission
 */
export const requirePermission = (permission: Permission) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthRequest;
    const user = authReq.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Super admin has all permissions
    if (user.role === UserRole.SUPER_ADMIN) {
      return next();
    }

    // Check if role has the required permission
    if (!hasPermission(user.role as UserRole, permission)) {
      return res.status(403).json({
        success: false,
        message: `You don't have permission to perform this action. Required: ${permission}`
      });
    }

    next();
  };
};

/**
 * Multiple Permissions Middleware (any of the permissions)
 */
export const requireAnyPermission = (...permissions: Permission[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthRequest;
    const user = authReq.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Super admin has all permissions
    if (user.role === UserRole.SUPER_ADMIN) {
      return next();
    }

    // Check if role has any of the required permissions
    const hasAny = permissions.some(permission => 
      hasPermission(user.role as UserRole, permission)
    );

    if (!hasAny) {
      return res.status(403).json({
        success: false,
        message: `You don't have permission to perform this action. Required one of: ${permissions.join(', ')}`
      });
    }

    next();
  };
};

/**
 * Multiple Permissions Middleware (all of the permissions)
 */
export const requireAllPermissions = (...permissions: Permission[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthRequest;
    const user = authReq.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Super admin has all permissions
    if (user.role === UserRole.SUPER_ADMIN) {
      return next();
    }

    // Check if role has all of the required permissions
    const hasAll = permissions.every(permission => 
      hasPermission(user.role as UserRole, permission)
    );

    if (!hasAll) {
      return res.status(403).json({
        success: false,
        message: `You don't have all required permissions: ${permissions.join(', ')}`
      });
    }

    next();
  };
};

/**
 * Super Admin Only Middleware
 */
export const superAdminOnly = (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  const user = authReq.user;

  if (!user || user.role !== UserRole.SUPER_ADMIN) {
    return res.status(403).json({
      success: false,
      message: 'This action requires Super Admin privileges'
    });
  }

  next();
};
