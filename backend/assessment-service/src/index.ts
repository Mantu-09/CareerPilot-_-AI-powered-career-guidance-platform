/**
 * Assessment Service - Production-Hardened Server
 */
import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectDatabase, getDatabaseStatus } from './config/database';
import { logger } from './utils/logger';
import assessmentRoutes from './routes/assessment.routes';

dotenv.config();

const app: Application = express();
const PORT = process.env.ASSESSMENT_SERVICE_PORT || 3003;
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
    : [process.env.FRONTEND_URL || 'http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  maxAge: 86400,
}));

app.use(compression({ level: 6, threshold: 1024 }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
}));

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: false, limit: '5mb' }));
app.use(hpp());
// Security: attack pattern detection + auth failure logging
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { securityLogger } = require('../../shared/src/middleware/securityLogger');
  app.use(securityLogger);
} catch { /* shared not compiled in this env */ }

app.use(morgan(isProduction ? 'combined' : 'dev', {
  stream: { write: (message: string) => logger.http(message.trim()) },
}));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  const dbStatus = getDatabaseStatus();
  res.json({
    success: true,
    service: 'assessment-service',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    uptime: process.uptime(),
  });
});

app.use('/api/v1/assessment', assessmentRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler â€” never leak stack traces in production
app.use((error: any, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error:', { message: error.message, stack: error.stack });
  res.status(error.status || 500).json({
    success: false,
    message: isProduction ? 'Internal server error' : error.message,
  });
});

// â”€â”€â”€ Start Server â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const startServer = async () => {
  try {
    await connectDatabase();
    logger.info('MongoDB connected');

    const server = app.listen(PORT, () => {
      logger.info(`ðŸš€ Assessment Service running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
    });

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
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
