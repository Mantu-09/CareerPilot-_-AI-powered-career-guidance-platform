import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ClientAttributes {
  id: string;
  counselorId: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  dateOfBirth?: Date;
  gender?: string;
  occupation?: string;
  education?: string;
  interests: string[];
  goals: string[];
  concerns: string[];
  status: 'active' | 'inactive' | 'completed' | 'on-hold';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  source: string;
  referredBy?: string;
  startDate: Date;
  endDate?: Date;
  totalSessions: number;
  completedSessions: number;
  upcomingSessions: number;
  missedSessions: number;
  totalSpent: number;
  lastSessionDate?: Date;
  nextSessionDate?: Date;
  notes?: string;
  tags: string[];
  emergencyContact?: object;
  consentGiven: boolean;
  consentDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ClientCreationAttributes extends Optional<ClientAttributes, 'id' | 'totalSessions' | 'completedSessions' | 'upcomingSessions' | 'missedSessions' | 'totalSpent'> {}

class Client extends Model<ClientAttributes, ClientCreationAttributes> implements ClientAttributes {
  public id!: string;
  public counselorId!: string;
  public userId!: string;
  public firstName!: string;
  public lastName!: string;
  public email!: string;
  public phone?: string;
  public avatar?: string;
  public dateOfBirth?: Date;
  public gender?: string;
  public occupation?: string;
  public education?: string;
  public interests!: string[];
  public goals!: string[];
  public concerns!: string[];
  public status!: 'active' | 'inactive' | 'completed' | 'on-hold';
  public priority!: 'low' | 'medium' | 'high' | 'urgent';
  public source!: string;
  public referredBy?: string;
  public startDate!: Date;
  public endDate?: Date;
  public totalSessions!: number;
  public completedSessions!: number;
  public upcomingSessions!: number;
  public missedSessions!: number;
  public totalSpent!: number;
  public lastSessionDate?: Date;
  public nextSessionDate?: Date;
  public notes?: string;
  public tags!: string[];
  public emergencyContact?: object;
  public consentGiven!: boolean;
  public consentDate?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Client.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    counselorId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    avatar: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    gender: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    occupation: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    education: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    interests: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    goals: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    concerns: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'completed', 'on-hold'),
      allowNull: false,
      defaultValue: 'active',
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'medium',
    },
    source: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'direct',
    },
    referredBy: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    totalSessions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    completedSessions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    upcomingSessions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    missedSessions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalSpent: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
    lastSessionDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    nextSessionDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    emergencyContact: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    consentGiven: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    consentDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'clients',
    modelName: 'Client',
  }
);

export default Client;
