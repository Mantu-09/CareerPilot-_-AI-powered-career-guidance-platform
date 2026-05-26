import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(__dirname, '../../../.env') });

// SECURITY: JWT_SECRET must be provided via environment variables — no fallback.
if (!process.env.JWT_SECRET) {
  console.error('[FATAL] JWT_SECRET environment variable is not set. Service cannot start securely.');
  process.exit(1);
}

export const config = {
  port: parseInt(process.env.STUDY_GROUPS_SERVICE_PORT || '3014', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET,
  db: {
    host: process.env.DB_HOST!,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'postgres',
    user: process.env.DB_USER!,
    password: process.env.DB_PASSWORD!,
    ssl: process.env.DB_SSL === 'true',
  },
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
};

