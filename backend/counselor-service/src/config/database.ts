import { Sequelize, Options } from 'sequelize';
import path from 'path';
import dotenv from 'dotenv';

// Load env from backend root
dotenv.config({ path: path.join(__dirname, '../../../.env') });
dotenv.config();

const useSQLite = process.env.USE_SQLITE === 'true';

const postgresConfig: Options = {
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'carrierpilot',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'mantu3503',
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
  },
  dialectOptions: process.env.DB_SSL === 'true' ? {
    ssl: {
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
    }
  } : {},
};

const sqliteConfig: Options = {
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../../database/counselor-service.db'),
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
  },
};

export const sequelize = new Sequelize(useSQLite ? sqliteConfig : postgresConfig);

export const initDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log(`📊 Counselor Service: Database connection established (${useSQLite ? 'SQLite' : 'PostgreSQL'})`);
    
    // Import models to register them
    require('../models/CounselorProfile.model');
    require('../models/Client.model');
    require('../models/Appointment.model');
    require('../models/Session.model');
    require('../models/CounselorSchedule.model');
    require('../models/CounselorEarning.model');
    require('../models/CounselorResource.model');
    require('../models/CounselorMessage.model');
    require('../models/CounselorReview.model');
    require('../models/ClientNote.model');
    
    // Sync all models
    await sequelize.sync({ alter: true });
    console.log('📋 Counselor Service: All models synchronized');
  } catch (error) {
    console.error('❌ Counselor Service: Database initialization failed:', error);
    throw error;
  }
};

export default sequelize;
