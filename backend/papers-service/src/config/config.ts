import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from the main backend .env file
dotenv.config({ path: path.join(__dirname, '../../../.env') });

export const config = {
  port: parseInt(process.env.PAPERS_SERVICE_PORT || '3012', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'carrierpilot',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'mantu3503',
    useSQLite: process.env.USE_SQLITE === 'true',
  },
  
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },
  
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
  },
  
  upload: {
    maxFileSize: 50 * 1024 * 1024, // 50MB
    allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  }
};

export default config;
