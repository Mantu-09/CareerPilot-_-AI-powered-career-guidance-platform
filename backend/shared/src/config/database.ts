import { Sequelize, Options } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Environment detection
const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

// PostgreSQL connection configuration
const postgresConfig: Options = {
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'carrierpilot',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  logging: isProduction ? false : console.log,
  pool: {
    max: 20,
    min: 5,
    acquire: 60000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: true, // Use snake_case for column names
    freezeTableName: true
  },
  dialectOptions: isProduction ? {
    ssl: {
      require: true,
      rejectUnauthorized: false // For cloud PostgreSQL (Azure, AWS, etc.)
    }
  } : {}
};

// SQLite configuration for local development (optional fallback)
const sqliteConfig = (dbPath: string): Options => ({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  }
});

// Database schemas for each service
export const DB_SCHEMAS = {
  AUTH: 'auth',
  TEACHER: 'teacher', 
  COLLEGE: 'college',
  PLANNER: 'planner',
  SUPPORT: 'support',
  ASSESSMENT: 'assessment',
  CHATBOT: 'chatbot'
} as const;

// Create Sequelize instance
export const createDatabaseConnection = (
  serviceName: string,
  schema?: string,
  sqlitePath?: string
): Sequelize => {
  // Use SQLite if explicitly requested for development
  const useSQLite = process.env.USE_SQLITE === 'true' && sqlitePath;
  
  if (useSQLite) {
    console.log(`📦 ${serviceName}: Using SQLite (development mode)`);
    return new Sequelize(sqliteConfig(sqlitePath));
  }

  // Use PostgreSQL
  const sequelize = new Sequelize({
    ...postgresConfig,
    schema: schema
  });

  console.log(`📦 ${serviceName}: Using PostgreSQL`);
  return sequelize;
};

// Database connection helper with retry logic
export const connectWithRetry = async (
  sequelize: Sequelize,
  serviceName: string,
  maxRetries: number = 5,
  retryDelay: number = 5000
): Promise<void> => {
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      await sequelize.authenticate();
      console.log(`✅ ${serviceName}: Database connected successfully`);
      return;
    } catch (error) {
      retries++;
      console.error(`❌ ${serviceName}: Database connection failed (attempt ${retries}/${maxRetries})`);
      
      if (retries === maxRetries) {
        throw new Error(`${serviceName}: Failed to connect to database after ${maxRetries} attempts`);
      }
      
      console.log(`⏳ ${serviceName}: Retrying in ${retryDelay / 1000} seconds...`);
      await new Promise(resolve => setTimeout(resolve, retryDelay));
    }
  }
};

// Sync database with options
export const syncDatabase = async (
  sequelize: Sequelize,
  serviceName: string,
  options: { alter?: boolean; force?: boolean } = {}
): Promise<void> => {
  try {
    const syncOptions = {
      alter: process.env.NODE_ENV === 'development' ? true : options.alter,
      force: options.force || false
    };
    
    await sequelize.sync(syncOptions);
    console.log(`📊 ${serviceName}: Database synchronized`);
  } catch (error) {
    console.error(`❌ ${serviceName}: Database sync failed:`, error);
    throw error;
  }
};

// Create schema if not exists (PostgreSQL only)
export const ensureSchema = async (
  sequelize: Sequelize,
  schema: string
): Promise<void> => {
  if (sequelize.getDialect() === 'postgres') {
    try {
      await sequelize.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
      console.log(`📁 Schema "${schema}" ready`);
    } catch (error) {
      console.error(`❌ Failed to create schema "${schema}":`, error);
    }
  }
};

// Default export for simple use cases
const defaultSequelize = new Sequelize(postgresConfig);
export default defaultSequelize;
