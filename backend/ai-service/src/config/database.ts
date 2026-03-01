import { Pool, PoolConfig } from 'pg';
import { config } from './index';

const poolConfig: PoolConfig = {
  host: config.db.host,
  port: config.db.port,
  database: config.db.name,
  user: config.db.user,
  password: config.db.password,
  max: config.isProduction ? 20 : 5,
  min: config.isProduction ? 5 : 1,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 30000,
  ...(config.db.ssl ? {
    ssl: { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' },
  } : {}),
};

export const pool = new Pool(poolConfig);

pool.on('error', (err: Error) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

/**
 * Execute a query with automatic connection management
 */
export async function query(text: string, params?: any[]) {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;
  if (!config.isProduction && duration > 100) {
    console.log(`Slow query (${duration}ms): ${text.substring(0, 100)}`);
  }
  return result;
}

/**
 * Check pgvector extension availability
 */
export async function checkPgVector(): Promise<boolean> {
  try {
    const result = await pool.query("SELECT extname FROM pg_extension WHERE extname = 'vector'");
    return result.rows.length > 0;
  } catch {
    return false;
  }
}

/**
 * Initialize database connection and verify pgvector
 */
export async function initDatabase(): Promise<void> {
  try {
    await pool.query('SELECT 1');
    console.log('PostgreSQL connected');

    const hasPgVector = await checkPgVector();
    if (!hasPgVector) {
      console.warn('pgvector extension not found. Run: CREATE EXTENSION vector;');
      console.warn('Or run the migration: backend/database/ai-vector-migration.sql');
    } else {
      console.log('pgvector extension verified');
    }
  } catch (error) {
    console.error('Database connection failed:', error);
    throw error;
  }
}
