import { Sequelize } from 'sequelize';
import config from './config';
import { logger } from '../utils/logger';

const sequelize = new Sequelize(
  config.database.name,
  config.database.user,
  config.database.password,
  {
    host: config.database.host,
    port: config.database.port,
    dialect: 'postgres',
    logging: config.nodeEnv === 'development' ? (sql) => logger.debug(sql) : false,
    pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
    dialectOptions: config.database.ssl
      ? {
          ssl: {
            rejectUnauthorized: config.database.sslRejectUnauthorized,
          },
        }
      : {},
  }
);

export const connectDatabase = async (): Promise<void> => {
  await sequelize.authenticate();
  logger.info('✅ Notes-service PostgreSQL connected');
  // NOTE: We do NOT call sequelize.sync() — tables are managed by SQL migrations.
  // Sequelize is used purely for querying, not schema management.
};

export { sequelize };
export default sequelize;
