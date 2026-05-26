import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { logger, morganStream } from './utils/logger';
import teacherRoutes from './routes/teacher.routes';
import teacherPortalRoutes from './routes/teacherPortal.routes';
import coachingRoutes from './routes/coaching.routes';
import { sequelize } from './config/database';

dotenv.config();

const app: Application = express();
const PORT = Number(process.env.TEACHER_SERVICE_PORT) || 3010;
const isProduction = process.env.NODE_ENV === 'production';

// â”€â”€â”€ Production Security â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  frameguard: { action: 'deny' },
  contentSecurityPolicy: isProduction ? undefined : false,
}));

app.use(cors({
  origin: isProduction
    ? (process.env.CORS_ORIGIN?.split(',').map(o => o.trim()) || [])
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

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false, limit: '2mb' }));
app.use(hpp());
// Security: attack pattern detection + auth failure logging
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { securityLogger } = require('../../shared/src/middleware/securityLogger');
  app.use(securityLogger);
} catch { /* shared not compiled in this env */ }
app.use(morgan(isProduction ? 'combined' : 'dev', { stream: morganStream }));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'teacher-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Routes
app.use('/api/v1/teachers', teacherRoutes);
app.use('/api/v1/teacher-portal', teacherPortalRoutes);
app.use('/api/v1/coaching', coachingRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Start server
const startServer = async () => {
  try {
    await sequelize.authenticate();
    logger.info('âœ… Database connected');

    if (isProduction) {
      logger.info('ðŸ“Š Production mode: skipping auto-sync');
    } else {
      try {
        await sequelize.sync({ alter: true });
        logger.info('âœ… Database tables synced (dev)');
      } catch (syncError) {
        logger.warn('âš ï¸ Database sync issue (non-fatal):', syncError);
      }
    }

    const server = app.listen(PORT, '0.0.0.0', () => {
      logger.info(`ðŸš€ Teacher Service running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
    });

    // Graceful shutdown
    const shutdown = (signal: string) => {
      logger.info(`${signal} received. Shutting down...`);
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(1), 10000);
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('uncaughtException', (err) => { logger.error('UNCAUGHT:', err); process.exit(1); });
    process.on('unhandledRejection', (reason) => { logger.error('UNHANDLED:', reason); process.exit(1); });
  } catch (error) {
    logger.error('âŒ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
