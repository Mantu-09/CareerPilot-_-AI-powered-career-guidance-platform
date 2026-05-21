// Deploy: 2026-05-21 11:06:23 UTC (fix notification FK)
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

app.use(cors({
  origin: isProduction
    ? String(config.corsOrigin || '').split(',').map((o: string) => o.trim())
    : true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  maxAge: 86400,
}));

app.use(compression({ level: 6, threshold: 1024 }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: false, limit: '50mb' }));
app.use(hpp());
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

// Error handling
app.use((err: any, _req: Request, res: Response, _next: any) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: isProduction ? 'Internal server error' : err.message,
  });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const startServer = async () => {
  try {
    await connectDatabase();

    // ─── HTTP Server + Socket.io ──────────────────────────────────────────────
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

      // ── join:user ────────────────────────────────────────────────────────
      // Called by useSocket hook immediately after connect.
      // Joins the personal room and emits current unread count.
      socket.on('join:user', async ({ userId }: { userId: string }) => {
        if (!userId) return;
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

      // ── authenticate ─────────────────────────────────────────────────────
      // Called by NotificationDropdown with the user's JWT.
      // Verifies the token, joins the user's personal room,
      // and immediately emits the current unread count.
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

      // ─── Keep-alive: Prevent Render free tier from sleeping ─────────
      if (config.nodeEnv === 'production') {
        const KEEP_ALIVE_INTERVAL = 14 * 60 * 1000;
        const selfUrl = process.env.RENDER_EXTERNAL_URL || 'https://careerpilot-ai-powered-career-guidance.onrender.com';
        setInterval(() => {
          const https = require('https');
          https.get(`${selfUrl}/health`, () => {}).on('error', () => {});
          console.log('🏓 Keep-alive ping sent');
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
