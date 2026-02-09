import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { connectDatabase } from './config/database';
import routes from './routes';
import uploadRoutes from './routes/upload.routes';
import { config } from './config/config';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = config.port;

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: config.corsOrigin,
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(morgan('combined'));

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'healthy', 
    service: 'accommodation-service',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Upload routes (for local image storage)
app.use('/api/v1/accommodation/upload', uploadRoutes);

// API Routes
app.use('/api/v1/accommodation', routes);

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDatabase();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🏠 Accommodation Service running on port ${PORT}`);
      console.log(`📝 Environment: ${config.nodeEnv}`);
      console.log(`🌐 Health check: http://localhost:${PORT}/health`);
      console.log(`📍 API Base: http://localhost:${PORT}/api/v1/accommodation`);
      console.log('');
      console.log('Available endpoints:');
      console.log('  GET  /api/v1/accommodation/properties');
      console.log('  GET  /api/v1/accommodation/properties/featured');
      console.log('  GET  /api/v1/accommodation/properties/popular-cities');
      console.log('  GET  /api/v1/accommodation/search');
      console.log('  GET  /api/v1/accommodation/search/suggestions');
      console.log('  GET  /api/v1/accommodation/amenities');
      console.log('  POST /api/v1/accommodation/owners/register');
      console.log('  POST /api/v1/accommodation/bookings');
      console.log('  POST /api/v1/accommodation/inquiries');
    });
  } catch (error) {
    console.error('❌ Failed to start Accommodation Service:', error);
    process.exit(1);
  }
};

startServer();
