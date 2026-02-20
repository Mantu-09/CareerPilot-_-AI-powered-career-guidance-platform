import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { logger, morganStream } from './utils/logger';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import adminRoutes from './routes/admin.routes';
import roommateRoutes from './routes/roommate.routes';
import jobRoutes from './routes/job.routes';
import collegeRoutes from './routes/college.routes';
import coachingRoutes from './routes/coaching.routes';
import homeTutorRoutes from './routes/home-tutor.routes';
import profileRoutes from './routes/profile.routes';
import uploadRoutes from './routes/upload.routes';
import { errorHandler } from './middleware/error.middleware';
import { sequelize } from './config/database';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = Number(process.env.AUTH_SERVICE_PORT) || 3001;

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(morgan('combined', { stream: morganStream }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'healthy', 
    service: 'auth-service',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/roommate', roommateRoutes);
app.use('/api/v1/jobs', jobRoutes);
app.use('/api/v1/colleges', collegeRoutes);
app.use('/api/v1/coaching', coachingRoutes);
app.use('/api/v1/home-tutors', homeTutorRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/upload', uploadRoutes);

// Error handling
app.use(errorHandler);

// Database connection and server start
(async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    logger.info('✅ PostgreSQL database connected successfully');

    // Sync database models (create tables if they don't exist)
    await sequelize.sync();
    logger.info('✅ Database tables ready');

    // Start server with callback
    app.listen(PORT, '0.0.0.0', () => {
      logger.info(`🚀 Auth Service running on port ${PORT}`);
      logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🌐 Health check: http://localhost:${PORT}/health`);
    });
    
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    console.error('Full error details:', error);
    process.exit(1);
  }
})();

// Prevent unhandled rejections from crashing the server
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  console.error('🔴 UNCAUGHT EXCEPTION:', error);
  console.error('Stack:', error.stack);
  // Don't exit - let's see what the error is first
  // process.exit(1);
});

// export default app;
