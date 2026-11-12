/**
 * Shared Security Middleware for all CareerPilot Backend Services
 * Production-hardened: rate limiting, CORS, helmet, compression, HPP, sanitization
 */
import { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import { securityLogger } from './securityLogger';

// ─── CORS Configuration ───────────────────────────────────────────────────────

// Hardcoded production origins — always allowed even if CORS_ORIGIN env is missing
// SF-2 fix: include www. variant so it works even if CORS_ORIGIN env is accidentally unset
const PRODUCTION_ORIGINS = [
  'https://careerpilot.software',
  'https://www.careerpilot.software',
];

const getAllowedOrigins = (): (string | RegExp)[] => {
  const origins = process.env.CORS_ORIGIN?.split(',').map(o => o.trim()).filter(Boolean) || [];
  if (process.env.NODE_ENV === 'production') {
    // Merge env origins with hardcoded production origins (deduplicated)
    const all = [...new Set([...PRODUCTION_ORIGINS, ...origins])];
    return all;
  }
  // In development, allow localhost variants
  return [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    ...origins,
  ];
};

export const corsMiddleware = () =>
  cors({
    origin: (origin, callback) => {
      const allowed = getAllowedOrigins();
      // Allow requests with no origin (mobile apps, curl, health checks)
      if (!origin) return callback(null, true);
      if (allowed.some(o => (o instanceof RegExp ? o.test(origin) : o === origin))) {
        return callback(null, true);
      }
      if (process.env.NODE_ENV !== 'production') {
        // In dev, be more lenient
        return callback(null, true);
      }
      callback(new Error(`CORS: Origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Request-ID'],
    exposedHeaders: ['X-Request-ID', 'X-RateLimit-Remaining'],
    maxAge: 86400, // 24 hours - browsers cache preflight
  });

// ─── Helmet (Security Headers) ───────────────────────────────────────────────

export const helmetMiddleware = () =>
  helmet({
    contentSecurityPolicy: process.env.NODE_ENV === 'production'
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: [
              "'self'",
              'https://apis.google.com',
              'https://www.gstatic.com',
              'https://www.googletagmanager.com',
            ],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            imgSrc: [
              "'self'",
              'data:',
              'blob:',
              'https://res.cloudinary.com',
              'https://lh3.googleusercontent.com',
              'https://www.googletagmanager.com',
              'https://api.mapbox.com',
            ],
            connectSrc: [
              "'self'",
              'https://*.supabase.co',
              'wss://*.supabase.co',
              'https://api.openai.com',
              'https://api.cloudinary.com',
              'https://api.mapbox.com',
              'https://events.mapbox.com',
              'https://identitytoolkit.googleapis.com',
              'https://securetoken.googleapis.com',
            ],
            frameSrc: ["'self'", 'https://www.google.com'],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            upgradeInsecureRequests: [],
          },
        }
      : false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true,
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    noSniff: true,
    dnsPrefetchControl: { allow: false },
    frameguard: { action: 'deny' },
    permittedCrossDomainPolicies: { permittedPolicies: 'none' },
  });

// ─── Rate Limiting ────────────────────────────────────────────────────────────

export const globalRateLimiter = (windowMinutes = 15, maxRequests = 100) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests. Please try again later.',
    },
    keyGenerator: (req: Request) => {
      // Use X-Forwarded-For in production (behind reverse proxy)
      return (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req.ip || 'unknown';
    },
    skip: (req: Request) => req.path === '/health',
  });

/** Strict rate limiter for auth endpoints (login, register, password reset) */
export const authRateLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // General auth endpoints: 20 per window
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many authentication attempts. Please try again after 15 minutes.',
    },
    keyGenerator: (req: Request) =>
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip || 'unknown',
  });

/** Brute-force guard for login specifically — max 5 per 15 min per IP */
export const loginRateLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many login attempts. Please try again in 15 minutes.',
    },
    keyGenerator: (req: Request) =>
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip || 'unknown',
  });

/** Rate limiter for registration — max 3 per hour per IP */
export const registerRateLimiter = () =>
  rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 3,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many registration attempts. Please try again in an hour.',
    },
    keyGenerator: (req: Request) =>
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip || 'unknown',
  });

/** Rate limiter for password reset — max 3 per hour, keyed by email OR IP */
export const passwordResetRateLimiter = () =>
  rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 3,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many password reset attempts. Please try again in an hour.',
    },
    keyGenerator: (req: Request) =>
      req.body?.email ||
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip || 'unknown',
  });

/** Rate limiter for upload endpoints */
export const uploadRateLimiter = () =>
  rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 30, // 30 uploads per hour
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Upload limit reached. Please try again later.',
    },
  });

// ─── Compression ──────────────────────────────────────────────────────────────

export const compressionMiddleware = () =>
  compression({
    level: 6,
    threshold: 1024, // Only compress responses > 1KB
    filter: (req: Request, res: Response) => {
      if (req.headers['x-no-compression']) return false;
      return compression.filter(req, res);
    },
  });

// ─── Request Sanitization ─────────────────────────────────────────────────────

/** Strip dangerous characters from request inputs to prevent XSS / NoSQL injection */
export const sanitizeInput = (req: Request, _res: Response, next: NextFunction) => {
  const sanitize = (obj: any): any => {
    if (typeof obj === 'string') {
      return obj
        .replace(/[<>]/g, '') // Strip HTML angle brackets
        .trim();
    }
    if (Array.isArray(obj)) return obj.map(sanitize);
    if (obj && typeof obj === 'object') {
      const clean: Record<string, any> = {};
      for (const [key, val] of Object.entries(obj)) {
        clean[key] = sanitize(val);
      }
      return clean;
    }
    return obj;
  };

  if (req.body) req.body = sanitize(req.body);
  if (req.query) req.query = sanitize(req.query);
  if (req.params) req.params = sanitize(req.params);
  next();
};

// ─── Request ID ───────────────────────────────────────────────────────────────

/** Attach a unique request ID for tracing */
export const requestId = (req: Request, res: Response, next: NextFunction) => {
  const id = (req.headers['x-request-id'] as string) || crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  req.headers['x-request-id'] = id;
  res.setHeader('X-Request-ID', id);
  next();
};

// ─── Security Response Headers ────────────────────────────────────────────────

/** Extra security headers not covered by Helmet */
export const extraSecurityHeaders = (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '0'); // Modern browsers don't need this; CSP is better
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.removeHeader('X-Powered-By');
  next();
};

// ─── Graceful Shutdown Helper ─────────────────────────────────────────────────

export const setupGracefulShutdown = (server: any, serviceName: string) => {
  const shutdown = (signal: string) => {
    console.log(`\n${signal} received. Shutting down ${serviceName} gracefully...`);
    server.close(() => {
      console.log(`${serviceName} closed. Exiting.`);
      process.exit(0);
    });
    // Force exit after 10s
    setTimeout(() => {
      console.error(`Force shutting down ${serviceName} after timeout`);
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('uncaughtException', (error) => {
    console.error(`🔴 ${serviceName} UNCAUGHT EXCEPTION:`, error);
    process.exit(1); // MUST exit on uncaught exceptions
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error(`🔴 ${serviceName} UNHANDLED REJECTION:`, reason);
    process.exit(1);
  });
};

// ─── Apply All Security Middleware at Once ────────────────────────────────────

export interface SecurityOptions {
  /** Max body size for JSON (default: '2mb') */
  bodyLimit?: string;
  /** Max body size for uploads (default: '10mb') */
  uploadLimit?: string;
  /** Rate limit: max requests per window (default: 100) */
  rateMax?: number;
  /** Rate limit window in minutes (default: 15) */
  rateWindowMinutes?: number;
  /** Enable compression (default: true) */
  enableCompression?: boolean;
  /** Serve static uploads folder */
  staticUploads?: boolean;
}

/**
 * Apply all production security middleware to an Express app.
 * Call this ONCE at the top of your service, before routes.
 */
export const applySecurityMiddleware = (
  app: Application,
  options: SecurityOptions = {}
) => {
  const {
    bodyLimit = '2mb',
    rateMax = 100,
    rateWindowMinutes = 15,
    enableCompression = true,
  } = options;

  // Trust proxy (required for rate limiting behind nginx/load balancer)
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // ── Manual preflight + CORS fallback ──────────────────────────────────────
  // Ensures CORS headers are ALWAYS present, even on errors or cold starts
  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin as string | undefined;
    if (origin) {
      const allowed = getAllowedOrigins();
      if (allowed.some(o => (o instanceof RegExp ? o.test(origin) : o === origin))) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
    }
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,PATCH,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With,X-Request-ID');
      res.setHeader('Access-Control-Max-Age', '86400');
      return res.status(204).end();
    }
    next();
  });

  // Security headers
  app.use(helmetMiddleware());
  app.use(extraSecurityHeaders);
  app.use(requestId);

  // CORS (additional handling via cors package)
  app.use(corsMiddleware());

  // Compression
  if (enableCompression) {
    app.use(compressionMiddleware());
  }

  // Rate limiting
  app.use(globalRateLimiter(rateWindowMinutes, rateMax));

  // Body parsing with safe limits
  app.use(require('express').json({ limit: bodyLimit }));
  app.use(require('express').urlencoded({ extended: false, limit: bodyLimit }));

  // HPP - HTTP Parameter Pollution protection
  app.use(hpp());

  // Input sanitization
  app.use(sanitizeInput);

  // Security attack + auth failure logging
  app.use(securityLogger);
};
