import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/config';
import { connectDatabase } from './config/database';
import { logger } from './utils/logger';
import papersRoutes from './routes/papers.routes';

// Import models to ensure associations are set up
import './models';

const app = express();

// Security Middleware
app.use(helmet());
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use(limiter);

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'papers-service',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/papers', papersRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error Handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
});

// Start Server
const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();

    // Start Express server with explicit binding to 0.0.0.0
    app.listen(config.port, '0.0.0.0', () => {
      logger.info(`🚀 Papers Service running on port ${config.port}`);
      logger.info(`📝 Environment: ${config.nodeEnv}`);
      logger.info(`🌐 Health check: http://localhost:${config.port}/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    console.error('Full error details:', error);
    process.exit(1);
  }
};

// Prevent unhandled rejections from crashing the server
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  console.error('🔴 UNCAUGHT EXCEPTION:', error);
  console.error('Stack:', error.stack);
});

startServer();

export default app;
