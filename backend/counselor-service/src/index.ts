import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './config/database';
import counselorRoutes from './routes/counselor.routes';
import counselorPortalRoutes from './routes/counselorPortal.routes';

dotenv.config({ path: '../.env' });

const app = express();
const PORT = process.env.COUNSELOR_SERVICE_PORT || 3006;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'counselor-service' });
});

// Routes
app.use('/api/v1/counselors', counselorRoutes);
app.use('/api/v1/counselor-portal', counselorPortalRoutes);

// Initialize database and start server
const startServer = async () => {
  try {
    await initDatabase();
    console.log('✅ Database initialized');

    app.listen(PORT, () => {
      console.log(`🚀 Counselor Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
