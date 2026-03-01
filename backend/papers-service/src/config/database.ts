import { Sequelize } from 'sequelize';
import path from 'path';
import config from './config';
import { logger } from '../utils/logger';

let sequelize: Sequelize;

if (config.database.useSQLite) {
  // SQLite configuration for development
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../../data/papers.sqlite'),
    logging: config.nodeEnv === 'development' ? console.log : false,
  });
} else {
  // PostgreSQL configuration for production
  sequelize = new Sequelize(
    config.database.name,
    config.database.user,
    config.database.password,
    {
      host: config.database.host,
      port: config.database.port,
      dialect: 'postgres',
      logging: config.nodeEnv === 'development' ? console.log : false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
      dialectOptions: process.env.DB_SSL === 'true' ? {
        ssl: {
          rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
        }
      } : {},
    }
  );
}

export const connectDatabase = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    logger.info(`✅ ${config.database.useSQLite ? 'SQLite' : 'PostgreSQL'} database connected successfully`);
    
    // Sync all models - use force: false to avoid recreating tables if they exist
    await sequelize.sync({ force: false });
    logger.info('✅ Database tables ready');
  } catch (error) {
    logger.error('❌ Unable to connect to the database:', error);
    throw error;
  }
};

export { sequelize };
export default sequelize;
