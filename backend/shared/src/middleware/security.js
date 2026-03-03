"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.applySecurityMiddleware = exports.setupGracefulShutdown = exports.extraSecurityHeaders = exports.requestId = exports.sanitizeInput = exports.compressionMiddleware = exports.uploadRateLimiter = exports.authRateLimiter = exports.globalRateLimiter = exports.helmetMiddleware = exports.corsMiddleware = void 0;
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const hpp_1 = __importDefault(require("hpp"));
// ─── CORS Configuration ───────────────────────────────────────────────────────
const getAllowedOrigins = () => {
    const origins = process.env.CORS_ORIGIN?.split(',').map(o => o.trim()) || [];
    if (process.env.NODE_ENV === 'production') {
        // In production, ONLY allow explicitly configured origins
        if (origins.length === 0) {
            console.warn('⚠️  CORS_ORIGIN not set in production! Defaulting to no origins allowed.');
            return [];
        }
        return origins;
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
const corsMiddleware = () => (0, cors_1.default)({
    origin: (origin, callback) => {
        const allowed = getAllowedOrigins();
        // Allow requests with no origin (mobile apps, curl, health checks)
        if (!origin)
            return callback(null, true);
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
exports.corsMiddleware = corsMiddleware;
// ─── Helmet (Security Headers) ───────────────────────────────────────────────
const helmetMiddleware = () => (0, helmet_1.default)({
    contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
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
exports.helmetMiddleware = helmetMiddleware;
// ─── Rate Limiting ────────────────────────────────────────────────────────────
const globalRateLimiter = (windowMinutes = 15, maxRequests = 100) => (0, express_rate_limit_1.default)({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.',
    },
    keyGenerator: (req) => {
        // Use X-Forwarded-For in production (behind reverse proxy)
        return req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
            req.ip || 'unknown';
    },
    skip: (req) => req.path === '/health',
});
exports.globalRateLimiter = globalRateLimiter;
/** Strict rate limiter for auth endpoints (login, register, password reset) */
const authRateLimiter = () => (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 attempts per window
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many authentication attempts. Please try again after 15 minutes.',
    },
    keyGenerator: (req) => req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
        req.ip || 'unknown',
});
exports.authRateLimiter = authRateLimiter;
/** Rate limiter for upload endpoints */
const uploadRateLimiter = () => (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 30, // 30 uploads per hour
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Upload limit reached. Please try again later.',
    },
});
exports.uploadRateLimiter = uploadRateLimiter;
// ─── Compression ──────────────────────────────────────────────────────────────
const compressionMiddleware = () => (0, compression_1.default)({
    level: 6,
    threshold: 1024, // Only compress responses > 1KB
    filter: (req, res) => {
        if (req.headers['x-no-compression'])
            return false;
        return compression_1.default.filter(req, res);
    },
});
exports.compressionMiddleware = compressionMiddleware;
// ─── Request Sanitization ─────────────────────────────────────────────────────
/** Strip dangerous characters from request inputs to prevent XSS / NoSQL injection */
const sanitizeInput = (req, _res, next) => {
    const sanitize = (obj) => {
        if (typeof obj === 'string') {
            return obj
                .replace(/[<>]/g, '') // Strip HTML tags
                .replace(/\$/g, '') // Strip MongoDB operators
                .trim();
        }
        if (Array.isArray(obj))
            return obj.map(sanitize);
        if (obj && typeof obj === 'object') {
            const clean = {};
            for (const [key, val] of Object.entries(obj)) {
                // Block keys starting with $ (NoSQL injection)
                if (!key.startsWith('$')) {
                    clean[key] = sanitize(val);
                }
            }
            return clean;
        }
        return obj;
    };
    if (req.body)
        req.body = sanitize(req.body);
    if (req.query)
        req.query = sanitize(req.query);
    if (req.params)
        req.params = sanitize(req.params);
    next();
};
exports.sanitizeInput = sanitizeInput;
// ─── Request ID ───────────────────────────────────────────────────────────────
/** Attach a unique request ID for tracing */
const requestId = (req, res, next) => {
    const id = req.headers['x-request-id'] || crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    req.headers['x-request-id'] = id;
    res.setHeader('X-Request-ID', id);
    next();
};
exports.requestId = requestId;
// ─── Security Response Headers ────────────────────────────────────────────────
/** Extra security headers not covered by Helmet */
const extraSecurityHeaders = (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '0'); // Modern browsers don't need this; CSP is better
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.removeHeader('X-Powered-By');
    next();
};
exports.extraSecurityHeaders = extraSecurityHeaders;
// ─── Graceful Shutdown Helper ─────────────────────────────────────────────────
const setupGracefulShutdown = (server, serviceName) => {
    const shutdown = (signal) => {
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
exports.setupGracefulShutdown = setupGracefulShutdown;
/**
 * Apply all production security middleware to an Express app.
 * Call this ONCE at the top of your service, before routes.
 */
const applySecurityMiddleware = (app, options = {}) => {
    const { bodyLimit = '2mb', rateMax = 100, rateWindowMinutes = 15, enableCompression = true, } = options;
    // Trust proxy (required for rate limiting behind nginx/load balancer)
    app.set('trust proxy', 1);
    app.disable('x-powered-by');
    // Security headers
    app.use((0, exports.helmetMiddleware)());
    app.use(exports.extraSecurityHeaders);
    app.use(exports.requestId);
    // CORS
    app.use((0, exports.corsMiddleware)());
    // Compression
    if (enableCompression) {
        app.use((0, exports.compressionMiddleware)());
    }
    // Rate limiting
    app.use((0, exports.globalRateLimiter)(rateWindowMinutes, rateMax));
    // Body parsing with safe limits
    app.use(require('express').json({ limit: bodyLimit }));
    app.use(require('express').urlencoded({ extended: false, limit: bodyLimit }));
    // HPP - HTTP Parameter Pollution protection
    app.use((0, hpp_1.default)());
    // Input sanitization
    app.use(exports.sanitizeInput);
};
exports.applySecurityMiddleware = applySecurityMiddleware;
