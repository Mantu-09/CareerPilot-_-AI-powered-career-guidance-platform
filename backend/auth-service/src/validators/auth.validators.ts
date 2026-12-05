import Joi from 'joi';
import { UserRole } from '../types';

const strongPasswordSchema = Joi.string()
  .min(10)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/)
  .messages({
    'string.min': 'Password must be at least 10 characters long',
    'string.max': 'Password must be 128 characters or fewer',
    'string.pattern.base': 'Password must include uppercase, lowercase, number, and special character',
  });

/**
 * Register Validation Schema
 */
export const registerSchema = Joi.object({
  firstName: Joi.string()
    .optional()
    .allow(''),

  lastName: Joi.string()
    .optional()
    .allow(''),

  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  
  password: strongPasswordSchema
    .required()
    .messages({
      'any.required': 'Password is required',
    }),
  
  ageConfirmed: Joi.boolean()
    .valid(true)
    .messages({
      'any.only': 'You must be at least 16 years of age to register',
    }),

  over16: Joi.boolean()
    .valid(true)
    .messages({
      'any.only': 'You must be at least 16 years of age to register',
    }),

  phone: Joi.string()
    .optional()
    .allow(''),
  
  role: Joi.string()
    .valid(...Object.values(UserRole))
    .optional()
    .default(UserRole.STUDENT),
}).or('ageConfirmed', 'over16').messages({
  'object.missing': 'Minimum age confirmation (16+) is required to register',
});

/**
 * Login Validation Schema
 */
export const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required',
    }),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string()
    .trim()
    .min(32)
    .required()
    .messages({
      'string.min': 'Reset token is invalid',
      'any.required': 'Reset token is required',
    }),
  password: strongPasswordSchema
    .required()
    .messages({
      'any.required': 'Password is required',
    }),
});
