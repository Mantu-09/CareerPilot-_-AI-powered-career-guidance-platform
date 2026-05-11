import { Sequelize, Options } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';

// Load env from backend root
dotenv.config({ path: path.join(__dirname, '../../../.env') });
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const useSQLite = process.env.USE_SQLITE === 'true'; // Set USE_SQLITE=true in .env to use SQLite

const postgresConfig: Options = {
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'carrierpilot',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'mantu3503',
  logging: isProduction ? false : console.log,
  pool: {
    max: isProduction ? 5 : 10,
    min: 1,
    acquire: 60000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  },
  dialectOptions: (isProduction || process.env.DB_SSL === 'true') ? {
    ssl: {
      rejectUnauthorized: false
    },
    connectTimeout: 30000
  } : {}
};

const sqliteConfig: Options = {
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../data/accommodation.db'),
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  }
};

export const sequelize = new Sequelize(useSQLite ? sqliteConfig : postgresConfig);

export const connectDatabase = async (maxRetries = 5): Promise<void> => {
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      await sequelize.authenticate();
      console.log('✅ Accommodation Service: Database connected successfully');
      
      // Sync models 
      await sequelize.sync({ force: false });
      console.log('📊 Accommodation Service: Models synchronized');
      
      // Manually add room_types column if it doesn't exist
      try {
        await sequelize.query(`ALTER TABLE properties ADD COLUMN room_types TEXT;`);
        console.log('📊 Added room_types column');
      } catch (e: any) {
        // Column might already exist
        if (!e.message.includes('duplicate column') && !e.message.includes('already exists')) {
          console.log('ℹ️ room_types column may already exist');
        }
      }
      
      return;
    } catch (error: any) {
      retries++;
      console.error(`❌ Accommodation Service: Database connection failed (attempt ${retries}/${maxRetries})`);
      console.error(`   Error: ${error.message}`);
      
      if (retries === maxRetries) {
        throw new Error(`Failed to connect to database after ${maxRetries} attempts`);
      }
      
      console.log(`⏳ Retrying in 5 seconds...`);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
};

export default sequelize;
