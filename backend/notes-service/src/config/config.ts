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

  // ── Cloudflare R2 (S3-compatible) ─────────────────────────────────────────
  // Used ONLY for handwritten notes PDFs and thumbnails.
  // Cloudinary (profile images, tutor photos, etc.) is separate and untouched.
  r2: {
    accountId:       process.env.CF_ACCOUNT_ID        || '',
    accessKeyId:     process.env.R2_ACCESS_KEY_ID     || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY  || '',
    // Private bucket — PDFs stored here, accessed via presigned URLs only
    bucket:      process.env.R2_BUCKET_NAME       || 'notes-pdfs',
    // Public bucket — thumbnails stored here, served via public URL
    thumbBucket: process.env.R2_THUMB_BUCKET_NAME || 'notes-thumbnails',
    // Public hostname of the thumbnails bucket
    // e.g. https://pub-xxxx.r2.dev  OR  https://cdn.careerpilot.software
    publicUrl: process.env.R2_PUBLIC_URL || '',
    // Presigned URL TTL in seconds — short window, just enough for one viewing session
    signedUrlTtlSeconds: parseInt(process.env.NOTES_SIGNED_URL_TTL || '300', 10), // 5 min
  },

  jwt: {
    secret: process.env.JWT_SECRET || '',
  },

  rateLimit: {
    // General listing endpoints
    windowMs:   15 * 60 * 1000, // 15 min
    maxGeneral: parseInt(process.env.NOTES_RATE_LIMIT_GENERAL || '200', 10),
    // Viewer endpoint (generates presigned URL + increments view_count)
    maxViewer:  parseInt(process.env.NOTES_RATE_LIMIT_VIEWER  || '30',  10),
  },

  razorpay: {
    keyId:          process.env.RAZORPAY_KEY_ID        || '',
    keySecret:      process.env.RAZORPAY_KEY_SECRET     || '',
    webhookSecret:  process.env.RAZORPAY_WEBHOOK_SECRET || '',
    // How long (minutes) each QR code stays open before auto-closing
    qrExpiryMinutes: parseInt(process.env.NOTES_QR_EXPIRY_MINUTES || '10', 10),
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },
};

export default config;