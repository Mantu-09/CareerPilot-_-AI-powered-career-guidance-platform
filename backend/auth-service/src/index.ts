import express, { Application, Request, Response } from 'express';
import http from 'http';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { Server as SocketIOServer } from 'socket.io';
import { logger, morganStream } from './utils/logger';
import {
  applySecurityMiddleware,
  authRateLimiter,
  uploadRateLimiter,
  setupGracefulShutdown,
} from '@careerpilot/shared';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import adminRoutes from './routes/admin.routes';
import roommateRoutes from './routes/roommate.routes';
import rentmateRoutes from './routes/rentmate.routes';
import jobRoutes from './routes/job.routes';
import collegeRoutes from './routes/college.routes';
import coachingRoutes from './routes/coaching.routes';
import homeTutorRoutes from './routes/home-tutor.routes';
import teacherRoutes from './routes/teacher.routes';
import counselorRoutes from './routes/counselor.routes';
import profileRoutes from './routes/profile.routes';
import uploadRoutes from './routes/upload.routes';
import verificationRoutes from './routes/verification.routes';
import dashboardRoutes from './routes/dashboard.routes';
import feedbackRoutes from './routes/feedback.routes';
import { errorHandler } from './middleware/error.middleware';
import { sequelize, ensureConnection } from './config/database';
// ─── College Finder DB layer (rollout-gated) ───────────────────
import { initCollegeFinderDb } from './models/college-finder';
import collegeFinderRoutes from './routes/college-finder.routes';
// Embedded papers + groups (no separate Render services needed)
import './papers/models';              // registers Sequelize models with shared DB
import './models/Feedback.model';      // register Feedback + FeedbackHelpful models
import './models/FeedbackHelpful.model';
import papersRouter from './papers/routes';
import groupsRouter from './groups/routes';
import { seedPapersData } from './papers/seed';
import { runPapersMigration } from './papers/migrate';
import { checkProvenanceColumns } from './utils/provenanceSchemaCheck';
// ─── Embedded Notes Service (loaded from dist/notes-service — copied by postbuild) ─
// eslint-disable-next-line @typescript-eslint/no-var-requires
const notesRouter = require('./notes-service/routes/notes.routes').default ||
                    require('./notes-service/routes/notes.routes');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const notesAdminRouter = require('./notes-service/routes/admin.routes').default ||
                         require('./notes-service/routes/admin.routes');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const notesWebhookRouter = require('./notes-service/routes/webhook.routes').default ||
                           require('./notes-service/routes/webhook.routes');
// ─── Embedded Accommodation Service (loaded from dist/accommodation-service — copied by postbuild) ─
// postbuild copies ../accommodation-service/dist → auth-service/dist/accommodation-service/
// eslint-disable-next-line @typescript-eslint/no-var-requires
const accomRouter = require('./accommodation-service/routes/index').default ||
                    require('./accommodation-service/routes/index');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const accomUploadRouter = require('./accommodation-service/routes/upload.routes').default ||
                          require('./accommodation-service/routes/upload.routes');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { connectDatabase: connectAccomDatabase } = require('./accommodation-service/config/database');
// ─── Embedded AI Service (loaded from dist/ai-service — copied by postbuild) ─
// eslint-disable-next-line @typescript-eslint/no-var-requires
const aiRouter = require('./ai-service/routes/ai.routes').default ||
                 require('./ai-service/routes/ai.routes');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { initDatabase: initAiDatabase } = require('./ai-service/config/database');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { registerCronJobs } = require('./ai-service/jobs/deadlineAlerts');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { embeddingSyncQueue } = require('./ai-service/services/embeddingSync');

dotenv.config();

// ─── Validate critical env vars in production ─────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  const required = ['JWT_SECRET', 'DB_PASSWORD', 'CORS_ORIGIN', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_FROM'];
  const missing = required.filter(k => !process.env[k]);
  if (missing.length) {
    console.error(`❌ FATAL: Missing required env vars: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    console.error('❌ FATAL: JWT_SECRET must be at least 32 characters in production');
    process.exit(1);
  }
}

const app: Application = express();
// Render.com provides PORT env var; fall back to AUTH_SERVICE_PORT, then 3001
const PORT = Number(process.env.PORT) || Number(process.env.AUTH_SERVICE_PORT) || 3001;

const SEARCH_SUGGESTION_SEEDS = [
  'career guidance for students',
  'career counseling india',
  'career assessment test',
  'best colleges in india',
  'engineering colleges in india',
  'medical colleges in india',
  'jee preparation tips',
  'neet preparation study plan',
  'previous year question papers',
  'home tutors near me',
  'coaching institutes for jee',
  'student accommodation in india',
  'pg in delhi for students',
  'find roommate for students',
  'internships for students',
  'study planner for exams',
  'careerpilot colleges',
  'careerpilot teachers',
  'careerpilot papers',
  'careerpilot ai career guide'
];

const normalizeSuggestionText = (value: string): string =>
  value.toLowerCase().replace(/\s+/g, ' ').trim();

const buildSuggestions = (query: string): string[] => {
  const normalizedQuery = normalizeSuggestionText(query);
  if (!normalizedQuery) {
    return SEARCH_SUGGESTION_SEEDS.slice(0, 10);
  }

  const startsWithMatches = SEARCH_SUGGESTION_SEEDS.filter((term) =>
    normalizeSuggestionText(term).startsWith(normalizedQuery)
  );

  const containsMatches = SEARCH_SUGGESTION_SEEDS.filter((term) => {
    const normalized = normalizeSuggestionText(term);
    return normalized.includes(normalizedQuery) && !normalized.startsWith(normalizedQuery);
  });

  const generatedBrandMatches = [
    `careerpilot ${normalizedQuery}`,
    `${normalizedQuery} on careerpilot`,
    `${normalizedQuery} career guidance`
  ];

  return Array.from(new Set([...startsWithMatches, ...containsMatches, ...generatedBrandMatches]))
    .slice(0, 10);
};

// ─── Production Security Middleware ───────────────────────────────────────────
applySecurityMiddleware(app, {
  bodyLimit: '5mb',         // Reduced from 50mb
  rateMax: 200,             // Auth service handles more varied requests
  rateWindowMinutes: 15,
});

// ── Razorpay webhook: needs raw body for HMAC signature — mount BEFORE express.json() ──
// This path must be mounted before the generic json middleware on line below.
app.use(
  '/api/payments/razorpay/webhook',
  express.raw({ type: 'application/json' }),
  (req: Request, _res: Response, next: express.NextFunction) => {
    (req as any).rawBody = req.body;
    next();
  }
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cookieParser()); // Required to read HttpOnly refresh token cookies

// Request logging (combined format in prod, dev format in dev)
app.use(morgan(
  process.env.NODE_ENV === 'production' ? 'combined' : 'dev',
  { stream: morganStream }
));

// Serve uploaded files with cache headers
app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
  maxAge: '7d',
  etag: true,
  lastModified: true,
  immutable: true,
}));

// Health check (excluded from rate limiting)
app.get('/health', async (_req: Request, res: Response) => {
  let dbStatus = 'unknown';
  try {
    await sequelize.authenticate();
    dbStatus = 'connected';
  } catch {
    dbStatus = 'disconnected';
  }
  res.json({
    status: dbStatus === 'connected' ? 'healthy' : 'degraded',
    service: 'careerpilot-unified-service',
    modules: ['auth', 'papers', 'study-groups', 'notes', 'accommodation', 'ai'],
    database: dbStatus,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// OpenSearch suggestions endpoint used by browser search provider integrations
app.get('/api/search/suggestions', (req: Request, res: Response) => {
  const query = typeof req.query.q === 'string' ? req.query.q : '';
  const suggestions = buildSuggestions(query);

  // OpenSearch suggestion response format: [query, [suggestions], [descriptions], [urls]]
  res.json([
    query,
    suggestions,
    suggestions.map((term) => `Search ${term} on CareerPilot`),
    suggestions.map((term) => `https://careerpilot.software/?search=${encodeURIComponent(term)}`)
  ]);
});

// ─── Auto-reconnect stale DB connections (Render free tier / Supabase pooler) ─
app.use('/api', async (_req, _res, next) => {
  try {
    await ensureConnection();
  } catch (err) {
    logger.error('DB reconnect failed in middleware', err);
  }
  next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────
// NOTE: login/register/password-reset all have their OWN dedicated rate limiters
//       applied inside auth.routes.ts (loginRateLimiter=5/15min, etc.).
//       Do NOT wrap the entire auth mount with authRateLimiter — that would share
//       a 20/15min budget across /refresh-token, which is called on EVERY page load.
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/roommate', roommateRoutes);
app.use('/api/v1/rentmate', rentmateRoutes);
app.use('/api/v1/jobs', jobRoutes);
app.use('/api/v1/colleges', collegeRoutes);
app.use('/api/v1/colleges', collegeFinderRoutes);
app.use('/api/v1/cf', collegeFinderRoutes);
app.use('/api/v1/coaching', coachingRoutes);
app.use('/api/v1/home-tutors', homeTutorRoutes);
app.use('/api/v1/teachers', teacherRoutes);
app.use('/api/v1/counselors', counselorRoutes);
app.get('/api/v1/assessment', (_req: Request, res: Response) => {
  res.json({
    success: true,
    mode: 'local-first',
    assessments: ['career-aptitude', 'personality-big5', 'interest-riasec'],
  });
});
app.get('/api/v1/study-planner', (_req: Request, res: Response) => {
  res.json({
    success: true,
    mode: 'local-first',
    message: 'Study Planner runs client-first with browser persistence.',
  });
});
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/upload', uploadRateLimiter(), uploadRoutes);
app.use('/api/v1/verify',    authRateLimiter(), verificationRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/feedback',  feedbackRoutes);

// ─── Embedded Accommodation Service (direct mount — no HTTP proxy) ─────────────
// Accommodation upload must be before the main /api/v1/accommodation mount
// so multer is applied correctly (same pattern as notes admin vs public routes).
app.use('/api/v1/accommodation/upload', accomUploadRouter);
app.use('/api/v1/accommodation', accomRouter);

// ─── Embedded Notes Service (mount BEFORE /api papers fallback so /api/notes never collides) ─
app.use('/api/notes/admin', notesAdminRouter);
app.use('/api/notes', notesRouter);
app.use('/api/payments/razorpay', notesWebhookRouter);

// ─── Embedded Papers & Study Groups (no separate services needed) ─────────────
app.use('/api/papers', papersRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/v1/groups', groupsRouter);
app.use('/api', papersRouter);

// ─── Embedded AI Service ─────────────────────────────────────────────────────
// Rate limiter for AI endpoints (20 req/min in prod — they cost money)
const aiRateLimiter = require('express-rate-limit')({
  windowMs: 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 20 : 100,
  message: { success: false, message: 'AI rate limit reached. Please wait a moment.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/v1/ai', aiRateLimiter, aiRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handling
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
// HTTP server is wrapped so Socket.io can share the same port
const httpServer = http.createServer(app);
// ─── Socket.io — Accommodation real-time notifications ───────────────────────
const isProduction = process.env.NODE_ENV === 'production';
const PROD_ORIGINS = ['https://careerpilot.software', 'https://www.careerpilot.software'];
const socketAllowedOrigins = isProduction
  ? [...PROD_ORIGINS, ...(process.env.CORS_ORIGIN || '').split(',').map((o: string) => o.trim()).filter(Boolean)]
  : true;

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: socketAllowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

// Make io accessible to accommodation controllers via global (same pattern as original service)
(global as any).__socketIO = io;

io.on('connection', (socket: any) => {
  logger.info(`🔌 Socket connected: ${socket.id}`);

  socket.on('join:user', async ({ userId }: { userId: string }) => {
    if (!userId) return;
    if (!socket.data.userId || socket.data.userId !== userId) {
      socket.emit('auth:error', { message: 'Authentication required before joining user room' });
      return;
    }
    socket.join(`user:${userId}`);
    logger.info(`👤 Socket ${socket.id} joined room user:${userId}`);
    try {
      // Require Notification model from embedded accommodation-service dist
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { Notification } = require('./accommodation-service/models');
      const count = await Notification.count({ where: { user_id: userId, is_read: false } });
      socket.emit('notification:unread_count', { count });
    } catch (err) {
      logger.error('Failed to fetch unread count on join:', err);
    }
  });

  socket.on('authenticate', async (token: string) => {
    try {
      const jwt = require('jsonwebtoken');
      const jwtSecret = process.env.JWT_SECRET || '';
      const decoded = jwt.verify(token, jwtSecret) as any;
      const userId = decoded.userId || decoded.id || decoded.sub;
      if (!userId) return;
      socket.data.userId = userId;
      socket.join(`user:${userId}`);
      logger.info(`🔐 Socket ${socket.id} authenticated → user:${userId}`);
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { Notification } = require('./accommodation-service/models');
        const count = await Notification.count({ where: { user_id: userId, is_read: false } });
        socket.emit('notification:unread_count', { count });
      } catch (err) {
        logger.error('Failed to fetch notification count:', err);
      }
    } catch (err: any) {
      logger.warn(`Socket auth failed (${socket.id}):`, err.message);
      socket.emit('auth:error', { message: 'Invalid token' });
    }
  });

  socket.on('disconnect', () => {
    logger.info(`🔌 Socket disconnected: ${socket.id}`);
  });
});

(async () => {
  try {
    await sequelize.authenticate();
    logger.info('✅ PostgreSQL database connected');

    // Run migration queries before sync to handle column/type changes
    try {
      // Convert ENUM columns to VARCHAR (PostgreSQL can't auto-alter ENUMs)
      await sequelize.query(`
        DO $$ BEGIN
          -- Add auth users columns introduced after initial production deploy
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='email_otp'
          ) THEN
            ALTER TABLE users ADD COLUMN email_otp VARCHAR(6);
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='email_otp_expiry'
          ) THEN
            ALTER TABLE users ADD COLUMN email_otp_expiry TIMESTAMPTZ;
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='phone_otp'
          ) THEN
            ALTER TABLE users ADD COLUMN phone_otp VARCHAR(6);
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='phone_otp_expiry'
          ) THEN
            ALTER TABLE users ADD COLUMN phone_otp_expiry TIMESTAMPTZ;
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='password_reset_token'
          ) THEN
            ALTER TABLE users ADD COLUMN password_reset_token VARCHAR(128);
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='password_reset_expiry'
          ) THEN
            ALTER TABLE users ADD COLUMN password_reset_expiry TIMESTAMPTZ;
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='session_version'
          ) THEN
            ALTER TABLE users ADD COLUMN session_version INTEGER NOT NULL DEFAULT 0;
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='teacher_verified'
          ) THEN
            ALTER TABLE users ADD COLUMN teacher_verified BOOLEAN DEFAULT false;
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='counselor_verified'
          ) THEN
            ALTER TABLE users ADD COLUMN counselor_verified BOOLEAN DEFAULT false;
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='pg_owner_verified'
          ) THEN
            ALTER TABLE users ADD COLUMN pg_owner_verified BOOLEAN DEFAULT false;
          END IF;
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='users' AND column_name='last_login_at'
          ) THEN
            ALTER TABLE users ADD COLUMN last_login_at TIMESTAMPTZ;
          END IF;

          -- Convert pg_type from ENUM to VARCHAR if needed
          IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='pg_owner_applications' AND column_name='pg_type' AND data_type='USER-DEFINED'
          ) THEN
            ALTER TABLE pg_owner_applications ALTER COLUMN pg_type TYPE VARCHAR(20) USING pg_type::text;
          END IF;
          -- Convert property_type from ENUM to VARCHAR if needed
          IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='pg_owner_applications' AND column_name='property_type' AND data_type='USER-DEFINED'
          ) THEN
            ALTER TABLE pg_owner_applications ALTER COLUMN property_type TYPE VARCHAR(50) USING property_type::text;
          END IF;
          -- Convert status from ENUM to VARCHAR if needed
          IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='pg_owner_applications' AND column_name='status' AND data_type='USER-DEFINED'
          ) THEN
            ALTER TABLE pg_owner_applications ALTER COLUMN status TYPE VARCHAR(20) USING status::text;
          END IF;
          -- Drop old total_beds column if it exists (replaced by total_rooms/available_rooms)
          IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='total_beds') THEN
            ALTER TABLE pg_owner_applications DROP COLUMN total_beds;
          END IF;
          -- Add total_rooms column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='total_rooms') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN total_rooms INTEGER NOT NULL DEFAULT 0;
          END IF;
          -- Add available_rooms column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='available_rooms') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN available_rooms INTEGER NOT NULL DEFAULT 0;
          END IF;
          -- Add nearby_places column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='nearby_places') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN nearby_places JSONB NOT NULL DEFAULT '[]'::jsonb;
          END IF;
          -- Add bio column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='bio') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN bio TEXT NOT NULL DEFAULT '';
          END IF;
          -- Add rules column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='rules') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN rules JSONB NOT NULL DEFAULT '[]'::jsonb;
          END IF;
          -- Add documents column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='documents') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN documents JSONB NOT NULL DEFAULT '{}'::jsonb;
          END IF;
          -- Add avatar column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='avatar') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN avatar VARCHAR(500);
          END IF;
          -- Add reviewed_by_name column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='reviewed_by_name') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN reviewed_by_name VARCHAR(200);
          END IF;
          -- Add approved_at column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='approved_at') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN approved_at TIMESTAMPTZ;
          END IF;
          -- Add rejected_at column if missing
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='rejected_at') THEN
            ALTER TABLE pg_owner_applications ADD COLUMN rejected_at TIMESTAMPTZ;
          END IF;
          -- Rename reviewed_by to reviewed_by_id if old column exists
          IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='reviewed_by')
             AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='reviewed_by_id') THEN
            ALTER TABLE pg_owner_applications RENAME COLUMN reviewed_by TO reviewed_by_id;
          END IF;
          -- Convert amenities/rules/room_types/meal_types from TEXT[] to JSONB if needed
          IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='amenities' AND data_type='ARRAY') THEN
            ALTER TABLE pg_owner_applications ALTER COLUMN amenities TYPE JSONB USING to_jsonb(amenities);
          END IF;
          IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='rules' AND data_type='ARRAY') THEN
            ALTER TABLE pg_owner_applications ALTER COLUMN rules TYPE JSONB USING to_jsonb(rules);
          END IF;
          IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='room_types' AND data_type='ARRAY') THEN
            ALTER TABLE pg_owner_applications ALTER COLUMN room_types TYPE JSONB USING to_jsonb(room_types);
          END IF;
          IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='meal_types' AND data_type='ARRAY') THEN
            ALTER TABLE pg_owner_applications ALTER COLUMN meal_types TYPE JSONB USING to_jsonb(meal_types);
          END IF;
          IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='nearby_places' AND data_type='ARRAY') THEN
            ALTER TABLE pg_owner_applications ALTER COLUMN nearby_places TYPE JSONB USING to_jsonb(nearby_places);
          END IF;
          -- Make application_number nullable if it's NOT NULL
          IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pg_owner_applications' AND column_name='application_number' AND is_nullable='NO') THEN
            ALTER TABLE pg_owner_applications ALTER COLUMN application_number DROP NOT NULL;
          END IF;
        END $$;
      `);
      // Drop old ENUM types if they exist
      await sequelize.query(`DROP TYPE IF EXISTS "enum_pg_owner_applications_property_type" CASCADE;`);
      await sequelize.query(`DROP TYPE IF EXISTS "enum_pg_owner_applications_pg_type" CASCADE;`);
      await sequelize.query(`DROP TYPE IF EXISTS "enum_pg_owner_applications_status" CASCADE;`);
      logger.info('✅ Migration queries executed');
    } catch (migrationErr: any) {
      logger.warn('⚠️ Migration queries skipped:', migrationErr.message);
    }

    // ─── Notes Service DB migration (021_handwritten_notes) ────────────────
    // Embedded inline so tables auto-exist after any DB reset.
    // ALL statements use IF NOT EXISTS / ON CONFLICT DO NOTHING — fully idempotent.
    try {
      await sequelize.query(`
        DO $$ BEGIN
          CREATE TYPE note_status AS ENUM ('draft', 'published', 'archived');
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$;

        DO $$ BEGIN
          CREATE TYPE note_payment_status AS ENUM ('pending', 'paid', 'expired', 'failed');
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$;
      `);
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS streams (
          id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
          name        VARCHAR(150) NOT NULL,
          slug        VARCHAR(150) NOT NULL,
          icon        VARCHAR(100),
          description TEXT,
          "order"     SMALLINT     NOT NULL DEFAULT 0,
          is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
          CONSTRAINT streams_slug_unique UNIQUE (slug)
        );
        CREATE TABLE IF NOT EXISTS note_subjects (
          id        UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
          stream_id UUID         NOT NULL
                      REFERENCES streams(id) ON DELETE RESTRICT ON UPDATE CASCADE,
          name      VARCHAR(200) NOT NULL,
          slug      VARCHAR(200) NOT NULL,
          CONSTRAINT note_subjects_stream_slug_unique UNIQUE (stream_id, slug)
        );
        CREATE INDEX IF NOT EXISTS idx_note_subjects_stream_id ON note_subjects (stream_id);
        CREATE TABLE IF NOT EXISTS notes (
          id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
          subject_id       UUID         NOT NULL
                             REFERENCES note_subjects(id) ON DELETE RESTRICT ON UPDATE CASCADE,
          title            VARCHAR(300) NOT NULL,
          description      TEXT,
          thumbnail_url    TEXT,
          pdf_url          TEXT         NOT NULL,
          pages            SMALLINT,
          semester_or_year VARCHAR(50),
          language         VARCHAR(80)  NOT NULL DEFAULT 'English',
          status           note_status  NOT NULL DEFAULT 'draft',
          view_count       INTEGER      NOT NULL DEFAULT 0,
          download_count   INTEGER      NOT NULL DEFAULT 0,
          created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_notes_subject_id     ON notes (subject_id);
        CREATE INDEX IF NOT EXISTS idx_notes_status         ON notes (status);
        CREATE INDEX IF NOT EXISTS idx_notes_subject_status ON notes (subject_id, status);
        CREATE TABLE IF NOT EXISTS note_purchases (
          id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id              UUID        NOT NULL
                                 REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
          note_id              UUID        NOT NULL
                                 REFERENCES notes(id) ON DELETE RESTRICT ON UPDATE CASCADE,
          amount               INTEGER     NOT NULL,
          razorpay_qr_code_id  VARCHAR(100),
          razorpay_payment_id  VARCHAR(100),
          payment_status       note_payment_status NOT NULL DEFAULT 'pending',
          purchased_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_note_purchases_user_id          ON note_purchases (user_id);
        CREATE INDEX IF NOT EXISTS idx_note_purchases_note_id          ON note_purchases (note_id);
        CREATE INDEX IF NOT EXISTS idx_note_purchases_user_note_status ON note_purchases (user_id, note_id, payment_status);
        CREATE TABLE IF NOT EXISTS app_settings (
          key         VARCHAR(100) PRIMARY KEY,
          value       TEXT         NOT NULL,
          description TEXT,
          updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
        );
        INSERT INTO app_settings (key, value, description)
        VALUES ('notes_download_price_paise', '4900',
                'Flat price in paise for downloading a handwritten note. 4900 = ₹49.')
        ON CONFLICT (key) DO NOTHING;
      `);
      logger.info('✅ Notes service tables ensured (021_handwritten_notes)');
    } catch (notesErr: any) {
      logger.warn('⚠️ Notes migration skipped:', notesErr.message);
    }

    // Add ppo_offer column to jobs table if it doesn't exist (022_jobs_ppo_offer)
    try {
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='jobs' AND column_name='ppo_offer'
          ) THEN
            ALTER TABLE jobs ADD COLUMN ppo_offer VARCHAR(500);
          END IF;
          
          -- Convert jobs.type to VARCHAR to support new values without ENUM restrictions
          IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name='jobs' AND column_name='type' AND data_type='USER-DEFINED'
          ) THEN
            ALTER TABLE jobs ALTER COLUMN type TYPE VARCHAR(100) USING type::text;
          END IF;
        END $$;
      `);
      logger.info('✅ Jobs migrations ensured (022_jobs_updates)');
    } catch (ppoErr: any) {
      logger.warn('⚠️ Jobs migrations skipped:', ppoErr.message);
    }

    // Sync database tables only outside production (production uses schema migrations / explicit bootstrap)
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync();
    } else {
      logger.info('ℹ️ sequelize.sync() skipped in production mode');
    }
    // Ensure dashboard tables exist
    try {
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS study_streaks (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL UNIQUE,
          current_streak INTEGER DEFAULT 0,
          longest_streak INTEGER DEFAULT 0,
          last_active_date DATE,
          total_active_days INTEGER DEFAULT 0,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS daily_activity_logs (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL,
          activity_date DATE NOT NULL,
          activity_type VARCHAR(50) NOT NULL,
          activity_ref_id UUID,
          metadata JSONB,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE UNIQUE INDEX IF NOT EXISTS daily_activity_logs_unique
          ON daily_activity_logs(user_id, activity_date, activity_type, COALESCE(activity_ref_id, '00000000-0000-0000-0000-000000000000'));
        CREATE TABLE IF NOT EXISTS subject_performance (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL,
          subject VARCHAR(100) NOT NULL,
          total_attempts INTEGER DEFAULT 0,
          total_correct INTEGER DEFAULT 0,
          total_wrong INTEGER DEFAULT 0,
          total_unattempted INTEGER DEFAULT 0,
          average_score FLOAT DEFAULT 0,
          best_score FLOAT DEFAULT 0,
          last_attempted_at TIMESTAMPTZ,
          updated_at TIMESTAMPTZ DEFAULT NOW(),
          UNIQUE(user_id, subject)
        );
      `);
    logger.info('✅ Dashboard tables ensured');
    } catch (dashErr: any) {
      logger.warn('⚠️ Dashboard table creation skipped:', dashErr.message);
    }

    // Run papers migration BEFORE announcing sync complete
    // Adds missing columns to existing tables — each column is independent
    await runPapersMigration();

    // Non-fatal check: log clear error if migration 022 provenance columns are missing
    await checkProvenanceColumns(sequelize, logger);

    logger.info('✅ Database tables synced');

    // Seed papers data (categories, boards, subjects, sample papers)
    await seedPapersData();

    // ─── Initialize Accommodation Service database (sync Sequelize models) ──
    try {
      await connectAccomDatabase();
      logger.info('✅ Accommodation Service DB initialized');
    } catch (accomErr: any) {
      logger.warn('⚠️ Accommodation DB init failed (non-fatal):', accomErr.message);
    }

    // ─── Initialize AI Service database (pgvector pool) ────────────────────
    try {
      await initAiDatabase();
      logger.info('✅ AI Service DB (pgvector) initialized');
    } catch (aiErr: any) {
      logger.warn('⚠️ AI DB init failed (non-fatal):', aiErr.message);
    }

    // ─── Initialize College Finder database (rollout-gated) ─────────────────
    if (process.env.NODE_ENV !== 'production' || process.env.CF_DB_BOOTSTRAP === 'true') {
      try {
        await initCollegeFinderDb(sequelize);
        logger.info('✅ College Finder DB initialized');
      } catch (cfErr: any) {
        logger.warn('⚠️ College Finder DB init failed (non-fatal):', cfErr.message);
      }
    } else {
      logger.info('ℹ️ College Finder DB skipped (production, CF_DB_BOOTSTRAP not set)');
    }

    // ─── Warm predictor model consistency cache once at startup (10m TTL) ─
    try {
      const { verifyPredictorModelConsistency } = require('./models/college-finder/predictor/probabilisticPredictor');
      await verifyPredictorModelConsistency(sequelize);
      logger.info('✅ Predictor model consistency verified and cached (10m TTL)');
    } catch (predErr: any) {
      logger.warn('⚠️ Predictor consistency warmup skipped (non-fatal):', predErr.message);
    }

    httpServer.listen(PORT, '0.0.0.0', () => {
      logger.info(`🚀 CareerPilot Unified Service running on port ${PORT}`);
      logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info('📦 Embedded modules: auth, papers, groups, notes, accommodation, ai');

      // ─── Keep-alive: Prevent single Render service from sleeping ──────
      if (process.env.NODE_ENV === 'production') {
        const KEEP_ALIVE_INTERVAL = 14 * 60 * 1000; // 14 minutes
        const selfUrl = process.env.RENDER_EXTERNAL_URL || 'https://careerpilot-apii.onrender.com';
        setInterval(() => {
          const https = require('https');
          https.get(`${selfUrl}/health`, () => {}).on('error', () => {});
          logger.info('🏓 Keep-alive self-ping sent');
        }, KEEP_ALIVE_INTERVAL);
        logger.info(`⏰ Keep-alive pinger active (every ${KEEP_ALIVE_INTERVAL / 60000}min)`);
      }

      // ─── Start AI background jobs (production only) ────────────────────
      if (process.env.NODE_ENV === 'production') {
        try {
          registerCronJobs();
          embeddingSyncQueue.start();
          logger.info('✅ AI cron jobs and embedding sync started');
        } catch (jobErr: any) {
          logger.warn('⚠️ AI background jobs failed to start (non-fatal):', jobErr.message);
        }
      }

      // ─── Start College Finder freshness scheduler (Prompt 13) ─────────
      if (process.env.NODE_ENV === 'production' || process.env.CF_FRESHNESS_JOB_ENABLED === 'true') {
        try {
          const { registerFreshnessScheduler } = require('./services/college-finder/freshnessJob');
          registerFreshnessScheduler();
        } catch (freshErr: any) {
          logger.warn('⚠️ College Finder freshness scheduler failed to start (non-fatal):', freshErr.message);
        }
      }
    });

    setupGracefulShutdown(httpServer, 'careerpilot-unified-service');
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
})();
