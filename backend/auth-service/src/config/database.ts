import fs from 'fs';
import { Sequelize, Options } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';

// Load env from backend root
dotenv.config({ path: path.join(__dirname, '../../../.env') });
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const useSQLite = process.env.USE_SQLITE === 'true';

// Opt-in .env.dev override: only when CF_USE_DEV_ENV=true or NODE_ENV=test, and NEVER when NODE_ENV=production
const allowDevEnv = !isProduction && (process.env.CF_USE_DEV_ENV === 'true' || process.env.NODE_ENV === 'test');
if (allowDevEnv) {
  const devEnvLocal = path.join(__dirname, '../../.env.dev');
  const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
  if (fs.existsSync(devEnvLocal)) {
    dotenv.config({ path: devEnvLocal, override: true });
  } else if (fs.existsSync(devEnvRoot)) {
    dotenv.config({ path: devEnvRoot, override: true });
  }

  // When running tests (NODE_ENV=test), isolate carrierpilot_dev by targeting carrierpilot_test
  if (process.env.NODE_ENV === 'test') {
    process.env.DB_NAME = process.env.DB_NAME_TEST || 'carrierpilot_test';
  }
}

/**
 * PostgreSQL Database Configuration (Production)
 * SQLite fallback for local development
 */

const postgresConfig: Options = {
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'carrierpilot',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  logging: process.env.NODE_ENV === 'development' && process.env.CF_SQL_LOG === 'true' ? console.log : false,
  pool: {
    max: isProduction ? 5 : 10,
    min: 0,               // Don't maintain idle connections (they go stale on Render free tier)
    acquire: 30000,       // 30s to acquire a connection
    idle: 10000,          // Release idle connections after 10s
    evict: 1000,          // Check for stale connections every 1s
  },
  retry: {
    max: 3,               // Retry failed queries up to 3 times
  },
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  },
  dialectOptions: {
    connectTimeout: 20000,  // 20s connection-level timeout
    ...(isProduction || process.env.DB_SSL === 'true'
      ? {
          ssl: {
            rejectUnauthorized: false  // Required for Supabase pooler connections
          }
        }
      : {}),
  }
};

const sqliteConfig: Options = {
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../data/auth.db'),
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  }
};

export const sequelize = new Sequelize(useSQLite ? sqliteConfig : postgresConfig);

/**
 * Print target database information for production and admin verification.
 */
export const printTargetDb = (): void => {
  if (useSQLite) {
    console.log(`[DB TARGET] SQLite: ${sqliteConfig.storage}`);
  } else {
    console.log(`[DB TARGET] PostgreSQL Host: ${postgresConfig.host}:${postgresConfig.port}, Database: ${postgresConfig.database}, User: ${postgresConfig.username}`);
  }
};

// Connection helper with retry
export const connectDatabase = async (maxRetries = 5): Promise<void> => {
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      await sequelize.authenticate();
      console.log(`✅ Auth Service: ${useSQLite ? 'SQLite' : 'PostgreSQL'} connected (Host: ${useSQLite ? 'local' : postgresConfig.host}:${postgresConfig.port}, DB: ${postgresConfig.database})`);
      
      // SECURITY: never auto-alter schema - use explicit SQL migrations instead; skip in production
      if (process.env.NODE_ENV !== 'production') {
        await sequelize.sync({ force: false, alter: false });
        console.log('📊 Auth Service: Database synchronized');
      } else {
        console.log('ℹ️ Auth Service: sequelize.sync() skipped in production');
      }
      return;
    } catch (error) {
      retries++;
      console.error(`❌ Auth Service: Connection failed (${retries}/${maxRetries})`);
      
      if (retries === maxRetries) throw error;
      await new Promise(r => setTimeout(r, 5000));
    }
  }
};

/**
 * Ensure the database connection is alive before a critical operation.
 * If stale (e.g., after Render cold start), reconnects the pool.
 */
export const ensureConnection = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
  } catch {
    console.warn('⚠️ DB connection stale — reconnecting pool...');
    // Close all stale connections and let the pool create fresh ones
    try { await sequelize.connectionManager.initPools(); } catch { /* ignore */ }
    await sequelize.authenticate(); // will throw if truly unreachable
  }
};

export default sequelize;
