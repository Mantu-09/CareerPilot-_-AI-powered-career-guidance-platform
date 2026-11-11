/**
 * College Finder — Rate Limiting Middleware (Part B.6 & Phase 13/14)
 *
 * Provides tailored, defense-in-depth rate limiting across all /api/v1/cf and /api/v1/colleges routes:
 *   • cfPublicLimiter: 100 requests / 15 minutes on standard public directory, filters, and detail profiles.
 *   • cfSuggestLimiter: 60 requests / 1 minute (stricter) on high-frequency typeahead autocomplete.
 *   • cfPublicApiLimiter: 60 requests / 1 minute on Phase 13 public read-only AI/researcher endpoints (/public/v1/*).
 *   • cfCompareLimiter: 30 requests / 1 minute (stricter) on multi-college matrix calculations.
 *   • cfShortlistLimiter: 60 requests / 15 minutes on student bookmarking endpoints.
 *   • cfAdminLimiter: 60 requests / 15 minutes on admin CRUD operations.
 *   • cfAdvisorLimiter: 20 requests / 15 minutes on multi-criteria AI recommendations.
 *   • cfSmartSearchLimiter: 40 requests / 15 minutes on natural language & pgvector search.
 *   • cfPredictorLimiter: 30 requests / 15 minutes on cutoff admission probability calculations.
 *   • cfChatLimiter: 20 requests / 1 minute on streaming advisor chat & tool-calling turns.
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
export const keyGenerator = (req: Request) => safeIpKeyGenerator(req.ip || '127.0.0.1');

/**
 * Factory for creating standard rate limiters with consistent key generation, headers, and test bypass.
 */
export function createCollegeFinderLimiter(options: {
  windowMs: number;
  max: number;
  message: string;
  skipTestBypass?: boolean;
}) {
  const enforceRealLimits = process.env.CF_STRICT_RATE_LIMITS === 'true';
  const shouldBypass = !enforceRealLimits && !options.skipTestBypass && isTest;
  return rateLimit({
    windowMs: options.windowMs,
    max: shouldBypass ? 5000 : options.max,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator,
    message: {
      success: false,
      message: options.message,
    },
  });
}

/**
 * Standard public endpoints: /colleges, /colleges/filters, /colleges/:slugOrId
 * 100 requests / 15 minutes
 */
export const cfPublicLimiter = createCollegeFinderLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests. Please try again later.',
});

/**
 * Stricter rate limiter for rapid typeahead autocomplete: /search/suggest
 * 60 requests / 1 minute
 */
export const cfSuggestLimiter = createCollegeFinderLimiter({
  windowMs: 1 * 60 * 1000,
  max: 60,
  message: 'Too many autocomplete requests. Please try again after 1 minute.',
});

/**
 * Public Read-Only API for AI Assistants & Researchers: /public/v1/*
 * 60 requests / 1 minute
 */
export const cfPublicApiLimiter = createCollegeFinderLimiter({
  windowMs: 1 * 60 * 1000,
  max: 60,
  message: 'Too many public API requests. Please try again after 1 minute.',
});

/**
 * Stricter rate limiter for multi-college comparison: /colleges/compare
 * 30 requests / 1 minute
 */
export const cfCompareLimiter = createCollegeFinderLimiter({
  windowMs: 1 * 60 * 1000,
  max: 30,
  message: 'Too many comparison requests. Please try again after 1 minute.',
});

/**
 * Authenticated student shortlist endpoints: /shortlists/*
 * 60 requests / 15 minutes
 */
export const cfShortlistLimiter = createCollegeFinderLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Too many shortlist operations. Please try again later.',
});

/**
 * Protected admin management endpoints: /admin/*
 * 60 requests / 15 minutes
 */
export const cfAdminLimiter = createCollegeFinderLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Too many admin operations. Please try again later.',
});

/**
 * College Advisor AI Recommendation rate limiter: /college-advisor/recommend
 * 20 requests / 15 minutes
 */
export const cfAdvisorLimiter = createCollegeFinderLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many recommendation requests. Please try again after 15 minutes.',
});

/**
 * Natural language Smart Search rate limiter: /colleges/smart-search
 * 40 requests / 15 minutes
 */
export const cfSmartSearchLimiter = createCollegeFinderLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: 'Too many smart search requests. Please try again after a few minutes.',
});

/**
 * College Predictor rate limiter: /colleges/predictor (Prompt 8)
 * 30 requests / 15 minutes
 */
export const cfPredictorLimiter = createCollegeFinderLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many predictor calculations. Please try again after a few minutes.',
});

/**
 * College Advisor Chat rate limiter: /colleges/college-advisor/chat (Prompt 9)
 * 20 requests / 1 minute
 */
export const cfChatLimiter = createCollegeFinderLimiter({
  windowMs: 1 * 60 * 1000,
  max: 20,
  message: 'Too many advisor chat messages. Please wait a minute before asking again.',
});


