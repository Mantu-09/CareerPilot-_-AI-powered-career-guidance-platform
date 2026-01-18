import { Sequelize } from 'sequelize';
import path from 'path';

const dbPath = path.join(__dirname, '../../../database/counselor-service.db');

export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
  },
});

export const initDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('📊 Database connection established');
    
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
    console.log('📋 All models synchronized');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
};

export default sequelize;
