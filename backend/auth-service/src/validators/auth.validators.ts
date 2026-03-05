import Joi from 'joi';
import { UserRole } from '../types';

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
  
  password: Joi.string()
    .min(8)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'any.required': 'Password is required',
    }),
  
  phone: Joi.string()
    .optional()
    .allow(''),
  
  role: Joi.string()
    .valid(...Object.values(UserRole))
    .optional()
    .default(UserRole.STUDENT),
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
