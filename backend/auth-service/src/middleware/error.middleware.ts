import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/**
 * Error Response Interface
 */
interface ErrorResponse {
  success: false;
  message: string;
  error?: string;
  stack?: string;
}

/**
 * Global Error Handler Middleware
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error(`Error: ${err.message}`, {
    path: req.path,
    method: req.method,
    stack: err.stack,
  });

  // Handle database connection / timeout errors with a friendly message
  const dbErrors = [
    'SequelizeConnectionError',
    'SequelizeConnectionAcquireTimeoutError',
    'SequelizeConnectionRefusedError',
    'SequelizeHostNotFoundError',
    'SequelizeConnectionTimedOutError',
  ];
  if (dbErrors.includes(err.name) || (err.message && err.message.includes('timeout'))) {
    return res.status(503).json({
      success: false,
      message: 'Service is temporarily unavailable. Please try again in a moment.',
    });
  }

  const statusCode = err.statusCode || 500;

  const errorResponse: ErrorResponse = {
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Something went wrong. Please try again.'
      : (err.message || 'Internal Server Error'),
  };

  // Include error details in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error = err.name;
    errorResponse.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
};

/**
 * Not Found Handler
 */
export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
  });
};
