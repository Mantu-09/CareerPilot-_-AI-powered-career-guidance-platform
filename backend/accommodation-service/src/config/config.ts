import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Server
  port: Number(process.env.PORT) || Number(process.env.ACCOMMODATION_SERVICE_PORT) || 3009,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    name: process.env.DB_NAME || 'carrierpilot',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    useSQLite: process.env.USE_SQLITE === 'true'
  },
  
  // CORS — fallback to false (deny all) if CORS_ORIGIN is not set, never '*'
  corsOrigin: process.env.CORS_ORIGIN?.split(',').map(o => o.trim()).filter(Boolean) || false,
  
  // File Upload
  upload: {
    maxFileSize: 5 * 1024 * 1024, // 5MB
    maxFiles: 20,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    uploadPath: process.env.UPLOAD_PATH || './uploads'
  },
  
  // Pagination
  pagination: {
    defaultLimit: 20,
    maxLimit: 100
  },
  
  // Search
  search: {
    defaultRadius: 5, // km
    maxRadius: 50 // km
  },
  
  // Feature Flags
  features: {
    enableVerification: process.env.ENABLE_VERIFICATION === 'true',
    enablePayments: process.env.ENABLE_PAYMENTS === 'true',
    enableNotifications: process.env.ENABLE_NOTIFICATIONS === 'true'
  }
};

export default config;
