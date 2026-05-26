import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database';
import plannerRoutes from './routes/planner.routes';

dotenv.config();

const app: Application = express();
const PORT = Number(process.env.STUDY_PLANNER_SERVICE_PORT) || 3007;
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({ hsts: { maxAge: 31536000, includeSubDomains: true, preload: true }, frameguard: { action: 'deny' }, contentSecurityPolicy: isProduction ? undefined : false }));
app.use(cors({ origin: isProduction ? (process.env.CORS_ORIGIN?.split(',').map(o => o.trim()) || []) : true, credentials: true, maxAge: 86400 }));
app.use(compression({ level: 6, threshold: 1024 }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 150, standardHeaders: true, legacyHeaders: false, skip: (req) => req.path === '/health' }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false, limit: '2mb' }));
app.use(hpp());
// Security: attack pattern detection + auth failure logging
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { securityLogger } = require('../../shared/src/middleware/securityLogger');
  app.use(securityLogger);
} catch { /* shared not compiled in this env */ }
app.use(morgan(isProduction ? 'combined' : 'dev'));

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'healthy', service: 'study-planner-service', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

app.use('/api/v1/study-planner', plannerRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const startServer = async () => {
  try {
    await connectDatabase();
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`ðŸš€ Study Planner Service running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
    });
    const shutdown = (signal: string) => { console.log(`${signal} received`); server.close(() => process.exit(0)); setTimeout(() => process.exit(1), 10000); };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('uncaughtException', (err) => { console.error('UNCAUGHT:', err); process.exit(1); });
    process.on('unhandledRejection', (reason) => { console.error('UNHANDLED:', reason); process.exit(1); });
  } catch (error) {
    console.error('âŒ Failed to start Study Planner Service:', error);
    process.exit(1);
  }
};

startServer();
