// Deploy: 2026-06-20 — fix: raise rate limits to stop 429 storms on notification polling
import express, { Application, Request, Response } from 'express';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import compression from 'compression';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import { connectDatabase } from './config/database';
import routes from './routes';
import uploadRoutes from './routes/upload.routes';
import { config } from './config/config';
// ─── Embedded Notes Service (loaded from pre-built dist at runtime) ──────────
// notes-service is compiled FIRST in the build command, so its dist/ exists
// eslint-disable-next-line @typescript-eslint/no-var-requires
const notesRouter = require('../../notes-service/dist/routes/notes.routes').default || require('../../notes-service/dist/routes/notes.routes');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const paymentRouter = require('../../notes-service/dist/routes/payment.routes').default || require('../../notes-service/dist/routes/payment.routes');

dotenv.config();

const app: Application = express();
const PORT = config.port;
const isProduction = config.nodeEnv === 'production';

// ─── Production Security ──────────────────────────────────────────────────────
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  frameguard: { action: 'deny' },
  contentSecurityPolicy: isProduction ? undefined : false,
}));

// Always allow careerpilot.software regardless of CORS_ORIGIN env var
const PROD_ORIGINS = [
  'https://careerpilot.software',
  'https://www.careerpilot.software',
  // Also include any extra origins from env (comma-separated)
  ...String(config.corsOrigin || '').split(',').map((o: string) => o.trim()).filter(Boolean),
];

app.use(cors({
  origin: isProduction
    ? (origin, callback) => {
        if (!origin || PROD_ORIGINS.includes(origin)) callback(null, true);
        else callback(new Error('Not allowed by CORS'));
      }
    : true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  maxAge: 86400,
}));

// ── Razorpay webhook must receive raw body for signature verification ──────────
// Mount BEFORE express.json() so the body is not yet parsed
app.use('/api/payments/razorpay/webhook',
  express.raw({ type: 'application/json' }),
  (req: Request, _res: Response, next: any) => { (req as any).rawBody = req.body; next(); }
);

app.use(compression({ level: 6, threshold: 1024 }));

// Global rate limit — raised from 150 to 500/15min to accommodate notification polling
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
  message: { success: false, message: 'Too many requests, please slow down.' },
}));


app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: false, limit: '50mb' }));
app.use(hpp());

// Security: attack pattern detection + auth failure logging
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { securityLogger } = require('../../shared/src/middleware/securityLogger');
  app.use(securityLogger);
} catch { /* shared not compiled in this env */ }

app.use(morgan(isProduction ? 'combined' : 'dev'));

// Static files with caching
app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
  maxAge: '7d', etag: true, lastModified: true,
}));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'accommodation-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.use('/api/v1/accommodation/upload', uploadRoutes);
app.use('/api/v1/accommodation', routes);

// ─── Notes Service (embedded) ─────────────────────────────────────────────────
// Accessible at https://careerpilot-ai-powered-career-guidance.onrender.com/api/notes/*
app.use('/api/notes', notesRouter);
app.use('/api/payments', paymentRouter);

// ─── Global Error Handler ──────────────────────────────────────────────────────
app.use((err: any, _req: Request, res: Response, _next: any) => {
  // Log full details server-side only (never expose DB internals to client)
  console.error('Unhandled error:', err.name, '|', err.message, '| constraint:', err.parent?.constraint || 'none');
  res.status(err.status || 500).json({
    success: false,
    message: err.status && err.status < 500 ? err.message : 'Internal server error',
    // _debug field removed — never expose DB constraint names or internal messages to clients
  });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const startServer = async () => {
  try {
    await connectDatabase();

    // ─── HTTP Server + Socket.io ───────────────────────────────────────────────
    // Using require() to avoid circular-import issues with the models layer
    const http = require('http');
    const { Server: SocketIOServer } = require('socket.io');
    const jwt = require('jsonwebtoken');
    const { Notification } = require('./models');

    const server = http.createServer(app);

    const io = new SocketIOServer(server, {
      cors: {
        origin: isProduction
          ? String(config.corsOrigin || '').split(',').map((o: string) => o.trim())
          : true,
        methods: ['GET', 'POST'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    });

    // ── Singleton export so controllers can emit without circular imports ──
    (global as any).__socketIO = io;

    io.on('connection', (socket: any) => {
      console.log(`🔌 Socket connected: ${socket.id}`);

      // ── join:user ──────────────────────────────────────────────────────────
      // SECURITY: Only allow joining a user room if the socket has already
      // authenticated via the 'authenticate' event (token validated against JWT).
      // Prevents unauthenticated sockets from joining any user's notification room.
      socket.on('join:user', async ({ userId }: { userId: string }) => {
        if (!userId) return;

        // Require prior JWT authentication — socket.data.userId is set by 'authenticate' event
        if (!socket.data.userId || socket.data.userId !== userId) {
          socket.emit('auth:error', { message: 'Authentication required before joining user room' });
          return;
        }

        socket.join(`user:${userId}`);
        console.log(`👤 Socket ${socket.id} joined room user:${userId}`);

        try {
          const count = await Notification.count({
            where: { user_id: userId, is_read: false },
          });
          socket.emit('notification:unread_count', { count });
        } catch (err) {
          console.error('Failed to fetch unread count on join:', err);
        }
      });

      // ── authenticate ───────────────────────────────────────────────────────
      socket.on('authenticate', async (token: string) => {
        try {
          const jwtSecret = process.env.JWT_SECRET || '';
          const decoded = jwt.verify(token, jwtSecret) as any;
          const userId = decoded.userId || decoded.id || decoded.sub;
          if (!userId) return;

          socket.data.userId = userId;
          socket.join(`user:${userId}`);
          console.log(`🔐 Socket ${socket.id} authenticated → user:${userId}`);

          const count = await Notification.count({
            where: { user_id: userId, is_read: false },
          });
          socket.emit('notification:unread_count', { count });
        } catch (err: any) {
          console.warn(`Socket auth failed (${socket.id}):`, err.message);
          socket.emit('auth:error', { message: 'Invalid token' });
        }
      });

      socket.on('disconnect', () => {
        console.log(`🔌 Socket disconnected: ${socket.id}`);
      });
    });

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🏠 Accommodation Service running on port ${PORT} [${config.nodeEnv}]`);
      console.log(`⚡ Socket.io real-time notifications active`);

      // ─── Keep-alive: Prevent Render free tier from sleeping ───────────────
      if (config.nodeEnv === 'production') {
        const KEEP_ALIVE_INTERVAL = 14 * 60 * 1000;
        const selfUrl = process.env.RENDER_EXTERNAL_URL || 'https://careerpilot-ai-powered-career-guidance.onrender.com';
        setInterval(() => {
          const https = require('https');
          https.get(`${selfUrl}/health`, () => {}).on('error', () => {});
          console.log('🔄 Keep-alive ping sent');
        }, KEEP_ALIVE_INTERVAL);
        console.log(`⏰ Keep-alive pinger active (every 14min)`);
      }
    });

    // Graceful shutdown
    const shutdown = (signal: string) => {
      console.log(`${signal} received. Shutting down gracefully...`);
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(1), 10000);
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT',  () => shutdown('SIGINT'));
    process.on('uncaughtException',  (err)    => { console.error('UNCAUGHT:', err); });
    process.on('unhandledRejection', (reason) => { console.error('UNHANDLED:', reason); });
  } catch (error) {
    console.error('❌ Failed to start Accommodation Service:', error);
    process.exit(1);
  }
};

startServer();
