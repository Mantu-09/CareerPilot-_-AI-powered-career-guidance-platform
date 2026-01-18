/**
 * MongoDB Database Configuration
 * 
 * This file handles MongoDB connection for the assessment service.
 * 
 * @fileoverview MongoDB connection setup
 * @author CareerPilot Development Team
 * @version 1.0.0
 * @created 2025-11-13
 */

import mongoose from 'mongoose';
import { logger } from '../../../shared/src/utils/logger';

/**
 * MongoDB connection options
 */
const mongoOptions = {
  // useNewUrlParser: true, // Deprecated in Mongoose 6+
  // useUnifiedTopology: true, // Deprecated in Mongoose 6+
  maxPoolSize: 10, // Maximum number of connections
  minPoolSize: 2, // Minimum number of connections
  serverSelectionTimeoutMS: 5000, // Timeout for server selection
  socketTimeoutMS: 45000, // Timeout for socket operations
  family: 4 // Use IPv4
};

/**
 * Connect to MongoDB
 */
export const connectDatabase = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/careerpilot_assessments';
    
    logger.info('Connecting to MongoDB...', { uri: mongoUri.replace(/\/\/.*@/, '//***@') });
    
    await mongoose.connect(mongoUri, mongoOptions);
    
    logger.info('MongoDB connected successfully', {
      host: mongoose.connection.host,
      database: mongoose.connection.name
    });
    
    // Handle connection events
    mongoose.connection.on('error', (error) => {
      logger.error('MongoDB connection error:', error);
    });
    
    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected. Attempting to reconnect...');
    });
    
    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected successfully');
    });
    
  } catch (error) {
    logger.error('Failed to connect to MongoDB:', error);
    throw error;
  }
};

/**
 * Disconnect from MongoDB
 */
export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected successfully');
  } catch (error) {
    logger.error('Error disconnecting from MongoDB:', error);
    throw error;
  }
};

/**
 * Check if database is connected
 */
export const isDatabaseConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

/**
 * Get database connection status
 */
export const getDatabaseStatus = (): {
  connected: boolean;
  state: string;
  host?: string;
  database?: string;
} => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  
  return {
    connected: mongoose.connection.readyState === 1,
    state: states[mongoose.connection.readyState as keyof typeof states] || 'unknown',
    host: mongoose.connection.host || undefined,
    database: mongoose.connection.name || undefined
  };
};

export default {
  connectDatabase,
  disconnectDatabase,
  isDatabaseConnected,
  getDatabaseStatus
};
