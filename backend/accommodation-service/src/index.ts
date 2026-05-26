// Deploy: 2026-05-22c â€” feat: computed_matches engine, recompute-all endpoint, updated matches page text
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

// â”€â”€â”€ Production Security â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

// â”€â”€â”€ Global Error Handler â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.use((err: any, _req: Request, res: Response, _next: any) => {
  console.error('Unhandled error:', err.name, '|', err.message, '| constraint:', err.parent?.constraint || 'none');
  res.status(err.status || 500).json({
    success: false,
    message: 'Internal server error',
    _debug: err.parent?.constraint || err.parent?.message || err.message,
  });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const startServer = async () => {
  try {
    await connectDatabase();

    // â”€â”€â”€ HTTP Server + Socket.io â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

    // â”€â”€ Singleton export so controllers can emit without circular imports â”€â”€
    (global as any).__socketIO = io;

    io.on('connection', (socket: any) => {
      console.log(`ðŸ”Œ Socket connected: ${socket.id}`);

      // â”€â”€ join:user â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      socket.on('join:user', async ({ userId }: { userId: string }) => {
        if (!userId) return;
        socket.join(`user:${userId}`);
        console.log(`ðŸ‘¤ Socket ${socket.id} joined room user:${userId}`);

        try {
          const count = await Notification.count({
            where: { user_id: userId, is_read: false },
          });
          socket.emit('notification:unread_count', { count });
        } catch (err) {
          console.error('Failed to fetch unread count on join:', err);
        }
      });

      // â”€â”€ authenticate â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      socket.on('authenticate', async (token: string) => {
        try {
          const jwtSecret = process.env.JWT_SECRET || '';
          const decoded = jwt.verify(token, jwtSecret) as any;
          const userId = decoded.userId || decoded.id || decoded.sub;
          if (!userId) return;

          socket.data.userId = userId;
          socket.join(`user:${userId}`);
          console.log(`ðŸ” Socket ${socket.id} authenticated â†’ user:${userId}`);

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
        console.log(`ðŸ”Œ Socket disconnected: ${socket.id}`);
      });
    });

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`ðŸ  Accommodation Service running on port ${PORT} [${config.nodeEnv}]`);
      console.log(`âš¡ Socket.io real-time notifications active`);

      // â”€â”€â”€ Keep-alive: Prevent Render free tier from sleeping â”€â”€â”€â”€â”€â”€â”€â”€â”€
      if (config.nodeEnv === 'production') {
        const KEEP_ALIVE_INTERVAL = 14 * 60 * 1000;
        const selfUrl = process.env.RENDER_EXTERNAL_URL || 'https://careerpilot-ai-powered-career-guidance.onrender.com';
        setInterval(() => {
          const https = require('https');
          https.get(`${selfUrl}/health`, () => {}).on('error', () => {});
          console.log('ðŸ“ Keep-alive ping sent');
        }, KEEP_ALIVE_INTERVAL);
        console.log(`â° Keep-alive pinger active (every 14min)`);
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
    console.error('âŒ Failed to start Accommodation Service:', error);
    process.exit(1);
  }
};

startServer();
