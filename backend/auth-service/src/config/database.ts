import { Sequelize, Options } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';

// Load env from backend root
dotenv.config({ path: path.join(__dirname, '../../../.env') });
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const useSQLite = process.env.USE_SQLITE === 'true';
const forceIPv4 = process.env.DB_FORCE_IPV4 !== 'false';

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
  password: process.env.DB_PASSWORD || 'mantu3503',
  logging: isProduction ? false : console.log,
  pool: {
    max: 20,
    min: 5,
    acquire: 60000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  },
  dialectOptions: {
    ...(isProduction || process.env.DB_SSL === 'true'
      ? {
          ssl: {
            rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
          }
        }
      : {}),
    ...(forceIPv4 ? { family: 4 } : {})
  } as any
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

// Connection helper with retry
export const connectDatabase = async (maxRetries = 5): Promise<void> => {
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      await sequelize.authenticate();
      console.log(`✅ Auth Service: ${useSQLite ? 'SQLite' : 'PostgreSQL'} connected`);
      
      await sequelize.sync({ alter: !isProduction });
      console.log('📊 Auth Service: Database synchronized');
      return;
    } catch (error) {
      retries++;
      console.error(`❌ Auth Service: Connection failed (${retries}/${maxRetries})`);
      
      if (retries === maxRetries) throw error;
      await new Promise(r => setTimeout(r, 5000));
    }
  }
};

export default sequelize;
