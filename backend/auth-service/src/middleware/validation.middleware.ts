import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

/**
 * Validation Middleware Factory
 */
export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      // Create a user-friendly combined error message
      const errorMessage = errors.map(e => e.message).join('. ');

      return res.status(400).json({
        success: false,
        message: errorMessage,
        errors,
      });
    }

    next();
  };
};
