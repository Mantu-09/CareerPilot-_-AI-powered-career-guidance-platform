import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { config } from './config';
import { initDatabase, pool } from './config/database';
import aiRoutes from './routes/ai.routes';

dotenv.config();

const app = express();
const isProduction = config.isProduction;

// Trust proxy
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Security
app.use(helmet({
  contentSecurityPolicy: isProduction ? undefined : false,
  hsts: isProduction ? { maxAge: 31536000, includeSubDomains: true } : false,
}));

// CORS
const allowedOrigins = isProduction
  ? config.cors.origins
  : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'];
app.use(cors({
  origin: isProduction
    ? (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) callback(null, true);
        else callback(new Error('Not allowed by CORS'));
      }
    : true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
}));

// Compression
app.use(compression());

// HPP
app.use(hpp());
// Security: attack pattern detection + auth failure logging
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { securityLogger } = require('../../shared/src/middleware/securityLogger');
  app.use(securityLogger);
} catch { /* shared not compiled in this env */ }

// Rate limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProduction ? 200 : 1000,
  message: { success: false, message: 'Too many requests' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// Stricter limit for AI endpoints (they cost money)
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: isProduction ? 20 : 100, // 20 AI requests per minute in production
  message: { success: false, message: 'AI rate limit reached. Please wait.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Body parsing
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'ai-service',
    timestamp: new Date().toISOString(),
    features: {
      gemini: !!config.gemini.apiKey,
      groq: !!config.groq.apiKey,
      pgvector: true,
    },
  });
});

// API Routes
app.use('/api/v1/ai', aiLimiter, aiRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: isProduction ? 'Internal server error' : err.message,
  });
});

// Start server
let server: any;
async function startServer() {
  try {
    await initDatabase();

    server = app.listen(config.port, '0.0.0.0', () => {
      console.log(`AI Service running on port ${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
      console.log(`Gemini API: ${config.gemini.apiKey ? 'configured' : 'NOT configured'}`);
      console.log(`Groq API: ${config.groq.apiKey ? 'configured' : 'NOT configured'}`);
      console.log(`Endpoints:`);
      console.log(`  POST /api/v1/ai/search â€” Platform-wide AI search`);
      console.log(`  POST /api/v1/ai/chat â€” Conversational AI`);
      console.log(`  POST /api/v1/ai/chat/stream â€” Streaming AI chat`);
      console.log(`  GET  /api/v1/ai/similar/:type/:id â€” Find similar`);
      console.log(`  POST /api/v1/ai/admin/sync â€” Trigger embedding sync`);
    });
  } catch (error) {
    console.error('Failed to start AI service:', error);
    process.exit(1);
  }
}

// Graceful shutdown
const gracefulShutdown = (signal: string) => {
  console.log(`${signal} received. Shutting down AI service...`);
  if (server) {
    server.close(async () => {
      await pool.end();
      console.log('AI service stopped.');
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000);
  } else {
    process.exit(0);
  }
};
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();

export default app;
