import dotenv from 'dotenv';
import path from 'path';
// Load from ai-service dir first, fall back to parent backend dir
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const config = {
  port: parseInt(process.env.AI_SERVICE_PORT || '3013', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',

  // Database (same PostgreSQL as other services, with pgvector)
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'carrierpilot',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    ssl: process.env.DB_SSL === 'true',
  },

  // Google Gemini (primary LLM + embeddings)
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    embeddingModel: process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001',
    embeddingDimensions: 768,
    maxOutputTokens: 2048,
    temperature: 0.7,
  },

  // Groq (backup/speed LLM)
  groq: {
    apiKey: process.env.GROQ_API_KEY || '',
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  },

  // Service URLs
  services: {
    auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  },

  // Search config
  search: {
    defaultLimit: 10,
    maxLimit: 50,
    similarityThreshold: 0.3,
    embeddingBatchSize: 50,
  },

  // CORS
  cors: {
    origins: process.env.CORS_ORIGIN?.split(',').map(o => o.trim()) || ['http://localhost:3000'],
  },
};
