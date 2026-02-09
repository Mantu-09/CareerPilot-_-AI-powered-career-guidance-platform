import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { logger, morganStream } from './utils/logger';
import teacherRoutes from './routes/teacher.routes';
import teacherPortalRoutes from './routes/teacherPortal.routes';
import { sequelize } from './config/database';

dotenv.config();

const app: Application = express();
const PORT = Number(process.env.TEACHER_SERVICE_PORT) || 3010;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: morganStream }));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'teacher-service',
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api/v1/teachers', teacherRoutes);
app.use('/api/v1/teacher-portal', teacherPortalRoutes);

// Database connection and server start
const startServer = async () => {
  try {
    await sequelize.authenticate();
    logger.info('✅ SQLite database connected successfully');

    await sequelize.sync({ alter: true });
    logger.info('✅ Database tables ready');

    const server = app.listen(PORT, '0.0.0.0');

    server.on('error', (error: any) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`❌ Port ${PORT} is already in use`);
      } else {
        logger.error('❌ Server error:', error);
      }
      console.error('Full error:', error);
      process.exit(1);
    });

    server.on('listening', () => {
      logger.info(`🚀 Teacher Service running on port ${PORT}`);
      logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🌐 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    console.error('Full error details:', error);
    process.exit(1);
  }
};

startServer();
