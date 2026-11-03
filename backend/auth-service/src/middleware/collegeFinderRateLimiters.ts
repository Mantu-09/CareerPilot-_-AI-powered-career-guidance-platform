/**
 * College Finder — Rate Limiting Middleware (Part B.6)
 *
 * Provides tailored rate limiting across all /api/v1/cf routes:
 *   • cfPublicLimiter: 100 requests / 15 minutes on standard search, filters, and detail.
 *   • cfSuggestLimiter: 60 requests / 1 minute (stricter) on high-frequency typeahead autocomplete.
 *   • cfCompareLimiter: 30 requests / 1 minute (stricter) on multi-college matrix calculations.
 *   • cfShortlistLimiter: 60 requests / 15 minutes on student bookmarking endpoints.
 *   • cfAdminLimiter: 60 requests / 15 minutes on admin CRUD operations.
 */

import { Request } from 'express';
import rateLimit from 'express-rate-limit';

const isTest = process.env.NODE_ENV === 'test';

// Extract ipKeyGenerator from express-rate-limit if available in installed version
const { ipKeyGenerator } = require('express-rate-limit');

/**
 * Fallback IPv6 /56 subnet normalizer if the installed express-rate-limit version
 * does not export ipKeyGenerator.
 */
function fallbackIpKeyGenerator(ip: string): string {
  if (!ip) return '127.0.0.1';
  if (ip.includes(':')) {
    const v4Match = ip.match(/(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/i);
    if (v4Match) return v4Match[1];
    const segments = ip.split(':').filter(Boolean);
    return segments.slice(0, 3).join(':') + '::/56';
  }
  return ip;
}

export const safeIpKeyGenerator: (ip: string, ipv6Subnet?: number | false) => string =
  typeof ipKeyGenerator === 'function' ? ipKeyGenerator : fallbackIpKeyGenerator;

/**
 * IP key generator relying on Express trust proxy (app.set('trust proxy', 1)).
 * Uses express-rate-limit's ipKeyGenerator (or fallback) to ensure IPv6 subnets (/56) are safely handled.
 */
const keyGenerator = (req: Request) => safeIpKeyGenerator(req.ip || '127.0.0.1');

/**
 * Standard public endpoints: /colleges, /colleges/filters, /colleges/:slugOrId
 */
export const cfPublicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 5000 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

/**
 * Stricter rate limiter for rapid typeahead autocomplete: /search/suggest
 */
export const cfSuggestLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: isTest ? 5000 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator,
  message: {
    success: false,
    message: 'Too many autocomplete requests. Please try again after 1 minute.',
  },
});

/**
 * Stricter rate limiter for multi-college comparison: /colleges/compare
 */
export const cfCompareLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: isTest ? 5000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator,
  message: {
    success: false,
    message: 'Too many comparison requests. Please try again after 1 minute.',
  },
});

/**
 * Authenticated student shortlist endpoints: /shortlists/*
 */
export const cfShortlistLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 5000 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator,
  message: {
    success: false,
    message: 'Too many shortlist operations. Please try again later.',
  },
});

/**
 * Protected admin management endpoints: /admin/*
 */
export const cfAdminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 5000 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator,
  message: {
    success: false,
    message: 'Too many admin operations. Please try again later.',
  },
});

/**
 * College Advisor AI Recommendation rate limiter: /college-advisor/recommend
 * 20 requests / 15 minutes
 */
export const cfAdvisorLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 5000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator,
  message: {
    success: false,
    message: 'Too many recommendation requests. Please try again after 15 minutes.',
  },
});

/**
 * Natural language Smart Search rate limiter: /colleges/smart-search
 * 40 requests / 15 minutes
 */
export const cfSmartSearchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 5000 : 40,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator,
  message: {
    success: false,
    message: 'Too many smart search requests. Please try again after a few minutes.',
  },
});

/**
 * College Predictor rate limiter: /colleges/predictor (Prompt 8)
 * 30 requests / 15 minutes
 */
export const cfPredictorLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 5000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator,
  message: {
    success: false,
    message: 'Too many predictor calculations. Please try again after a few minutes.',
  },
});

/**
 * College Advisor Chat rate limiter: /colleges/college-advisor/chat (Prompt 9)
 * 20 requests / 1 minute
 */
export const cfChatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: isTest ? 5000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator,
  message: {
    success: false,
    message: 'Too many advisor chat messages. Please wait a minute before asking again.',
  },
});


