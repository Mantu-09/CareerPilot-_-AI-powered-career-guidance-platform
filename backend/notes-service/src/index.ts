import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import { config } from './config/config';
import { connectDatabase } from './config/database';
import { logger } from './utils/logger';
import notesRoutes from './routes/notes.routes';
import adminRoutes from './routes/admin.routes';
import webhookRoutes from './routes/webhook.routes';

// Register model associations
import './models';

const app = express();
const isProd = config.nodeEnv === 'production';

// ─── Trust proxy (Render / nginx reverse proxy) ───────────────────────────────
app.set('trust proxy', 1);
app.disable('x-powered-by');

// ─── Security headers ─────────────────────────────────────────────────────────
// frame-ancestors must explicitly include our app origin so the PDF viewer
// iframe (served from this service) can be embedded on careerpilot.software.
const FRAME_ANCESTORS = isProd
  ? ["'self'", 'https://careerpilot.software', 'https://www.careerpilot.software']
  : ["'self'", 'http://localhost:3000', 'http://localhost:3001'];

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        // Keep Helmet's safe defaults for all other directives
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        // Override frame-ancestors to allow our app to embed the PDF proxy
        frameAncestors: FRAME_ANCESTORS,
      },
    },
    hsts: isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
  })
);

// ─── CORS ─────────────────────────────────────────────────────────────────────
// Always allow the production domain. Additional origins can be added via the
// CORS_ORIGIN env var as a comma-separated list (useful for staging/preview URLs).
const PROD_ORIGINS = ['https://careerpilot.software', 'https://www.careerpilot.software'];
const allowedOrigins = isProd
  ? [
      ...PROD_ORIGINS,
      ...(process.env.CORS_ORIGIN || '').split(',').map((o) => o.trim()).filter(Boolean),
    ]
  : ['http://localhost:3000', 'http://localhost:3001'];

// ── Unconditional early CORS headers ─────────────────────────────────────────
// These run BEFORE the cors() package and before body parsing so that even
// Render-level error responses (413, 502, 503, 504) include the CORS headers.
// Without this, the browser sees an opaque network error and reports it as a
// CORS policy violation, masking the real server error.
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
  const origin = req.headers.origin as string | undefined;
  const allowed = isProd ? allowedOrigins : ['http://localhost:3000', 'http://localhost:3001'];
  if (origin && (allowed.includes(origin) || !isProd)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Max-Age', '86400');
    res.status(204).end();
    return;
  }
  next();
});

app.use(
  cors({
    origin: isProd
      ? (origin, callback) => {
          // Allow server-to-server requests (no origin) and whitelisted origins
          if (!origin || allowedOrigins.includes(origin)) callback(null, true);
          else {
            logger.warn(`[CORS] Blocked request from origin: ${origin}`);
            callback(new Error('Not allowed by CORS'));
          }
        }
      : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  })
);

// ─── Compression + HPP ────────────────────────────────────────────────────────
app.use(compression());
app.use(hpp());

// ─── Security logger (shared middleware, optional) ────────────────────────────
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { securityLogger } = require('../../shared/src/middleware/securityLogger');
  app.use(securityLogger);
} catch { /* shared not compiled in this env — skip */ }

// ─── Global rate limiter (coarse ceiling — per-route limiters are tighter) ───
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isProd ? 500 : 2000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' },
    keyGenerator: (req) => req.ip ?? 'unknown',
  })
);

// ─── Webhook route (raw body — MUST come before express.json()) ──────────────
// Razorpay HMAC-SHA256 signature verification requires the raw request bytes.
// If express.json() runs first, the body is re-serialised and the HMAC fails.
app.use(
  '/api/payments/razorpay',
  express.raw({ type: 'application/json' }),
  webhookRoutes
);

// ─── Body parser ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '512kb' }));
app.use(express.urlencoded({ extended: true, limit: '512kb' }));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'healthy',
    service: 'notes-service',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ─── API routes ───────────────────────────────────────────────────────────────
// All notes routes live under /api/notes — completely separate namespace from
// /api/papers (papers-service) to guarantee zero collision.
// Admin routes first (more specific prefix wins over wildcard /:id in public router)
app.use('/api/notes/admin', adminRoutes);
app.use('/api/notes', notesRoutes);

// ─── 404 handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error('[notes-service] Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: isProd ? 'Internal server error' : err.message,
    ...(isProd ? {} : { stack: err.stack }),
  });
});

// ─── Server bootstrap ─────────────────────────────────────────────────────────
let server: ReturnType<typeof app.listen>;

const startServer = async () => {
  try {
    await connectDatabase();
    server = app.listen(config.port, '0.0.0.0', () => {
      // Allow up to 10 minutes for large PDF uploads (200 MB → R2 can take time)
      server.timeout = 600_000;
      logger.info(`📝  Notes Service running on port ${config.port}`);
      logger.info(`    Environment : ${config.nodeEnv}`);
      logger.info(`    Health      : http://localhost:${config.port}/health`);
      logger.info(`    Routes      : /api/notes/*`);
    });
  } catch (err) {
    logger.error('Failed to start notes-service:', err);
    process.exit(1);
  }
};

// ─── Graceful shutdown ────────────────────────────────────────────────────────
const gracefulShutdown = (signal: string) => {
  logger.info(`${signal} received — shutting down notes-service gracefully`);
  if (server) {
    server.close(() => {
      logger.info('Server closed.');
      process.exit(0);
    });
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10_000);
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT',  () => gracefulShutdown('SIGINT'));
process.on('unhandledRejection', (reason) => logger.error('Unhandled rejection:', reason));
process.on('uncaughtException',  (err)    => { logger.error('Uncaught exception:', err); process.exit(1); });

startServer();

export default app;