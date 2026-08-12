import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../../.env') });

export const config = {
  port: parseInt(process.env.NOTES_SERVICE_PORT || '3015', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'postgres',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    ssl: process.env.DB_SSL === 'true',
    sslRejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  },

  supabase: {
    url: process.env.SUPABASE_URL || '',
    serviceKey: process.env.SUPABASE_SERVICE_KEY || '',
    // Storage bucket that holds notes PDFs (must be private)
    notesBucket: process.env.NOTES_BUCKET_NAME || 'notes-pdfs',
    // Signed URL TTL in seconds — short window, just enough for one viewing session
    signedUrlTtlSeconds: parseInt(process.env.NOTES_SIGNED_URL_TTL || '300', 10), // 5 min
  },

  jwt: {
    secret: process.env.JWT_SECRET || '',
  },

  rateLimit: {
    windowMs: 15 * 60 * 1000,   // 15 min
    maxGeneral: parseInt(process.env.NOTES_RATE_LIMIT_GENERAL || '200', 10),
    // Viewer endpoint (signs URL + increments view_count)
    maxViewer: parseInt(process.env.NOTES_RATE_LIMIT_VIEWER || '30', 10),
  },

  razorpay: {
    keyId:         process.env.RAZORPAY_KEY_ID     || '',
    keySecret:     process.env.RAZORPAY_KEY_SECRET  || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
    // How long (minutes) each QR code stays open before auto-closing
    qrExpiryMinutes: parseInt(process.env.NOTES_QR_EXPIRY_MINUTES || '10', 10),
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },
};

export default config;