/**
 * Assessment Service - Main Server File
 * 
 * This is the entry point for the assessment microservice.
 * It handles:
 * - Express server setup
 * - MongoDB connection
 * - Middleware configuration
 * - Route registration
 * - Error handling
 * 
 * @fileoverview Assessment service server
 * @author CareerPilot Development Team
 * @version 1.0.0
 * @created 2025-11-13
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectDatabase, getDatabaseStatus } from './config/database';
import { logger } from '../../shared/src/utils/logger';
import assessmentRoutes from './routes/assessment.routes';

// Load environment variables
dotenv.config();

// Create Express app
const app: Application = express();
const PORT = process.env.ASSESSMENT_SERVICE_PORT || 3002;

/**
 * Middleware Configuration
 */

// Security headers
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// HTTP request logging
app.use(morgan('combined', {
  stream: {
    write: (message: string) => logger.http(message.trim())
  }
}));

/**
 * Routes
 */

// Health check
app.get('/health', (_req: Request, res: Response) => {
  const dbStatus = getDatabaseStatus();
  
  res.status(200).json({
    success: true,
    service: 'assessment-service',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/v1/assessment', assessmentRoutes);

// Root endpoint
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'CareerPilot Assessment Service API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      questions: '/api/v1/assessment/questions/:type',
      start: '/api/v1/assessment/start',
      saveProgress: '/api/v1/assessment/save-progress',
      submit: '/api/v1/assessment/submit',
      results: '/api/v1/assessment/results',
      progress: '/api/v1/assessment/progress'
    }
  });
});

/**
 * Error Handling Middleware
 */

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
    method: req.method
  });
});

// Global error handler
app.use((error: any, req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error:', {
    message: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method
  });
  
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

/**
 * Server Startup
 */
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();
    logger.info('MongoDB connected successfully');
    
    // Start Express server
    app.listen(PORT, () => {
      logger.info(`Assessment service started successfully`, {
        port: PORT,
        environment: process.env.NODE_ENV || 'development',
        nodeVersion: process.version
      });
      
      console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🎓 CareerPilot Assessment Service                       ║
║                                                            ║
║   Status: ✅ Running                                       ║
║   Port: ${PORT}                                           ║
║   Environment: ${process.env.NODE_ENV || 'development'}   ║
║   API: http://localhost:${PORT}/api/v1/assessment         ║
║                                                            ║
║   Assessments Available:                                   ║
║   • Big Five Personality Test (50 questions)              ║
║   • Holland Code (RIASEC) Test (60 questions)             ║
║   • Aptitude Tests (80 questions)                         ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
      `);
    });
    
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

/**
 * Graceful Shutdown
 */
const gracefulShutdown = async (signal: string) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);
  
  // Stop accepting new requests
  // Close database connections
  // Clean up resources
  
  process.exit(0);
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection at:', { promise, reason });
  process.exit(1);
});

// Start the server
startServer();

export default app;
