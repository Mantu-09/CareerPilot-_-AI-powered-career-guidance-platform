import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface CounselorProfileAttributes {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  title: string;
  bio: string;
  specializations: string[];
  qualifications: string[];
  certifications: string[];
  experience: number;
  languages: string[];
  hourlyRate: number;
  sessionTypes: string[];
  availability: object;
  location?: string;
  timezone: string;
  isOnline: boolean;
  isVerified: boolean;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verificationDocuments?: string[];
  rating: number;
  totalReviews: number;
  totalClients: number;
  totalSessions: number;
  totalEarnings: number;
  responseTime: number;
  acceptingNewClients: boolean;
  maxActiveClients: number;
  currentActiveClients: number;
  socialLinks?: object;
  website?: string;
  lastActive: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface CounselorProfileCreationAttributes extends Optional<CounselorProfileAttributes, 'id' | 'rating' | 'totalReviews' | 'totalClients' | 'totalSessions' | 'totalEarnings' | 'responseTime' | 'currentActiveClients'> {}

class CounselorProfile extends Model<CounselorProfileAttributes, CounselorProfileCreationAttributes> implements CounselorProfileAttributes {
  public id!: string;
  public userId!: string;
  public firstName!: string;
  public lastName!: string;
  public email!: string;
  public phone?: string;
  public avatar?: string;
  public title!: string;
  public bio!: string;
  public specializations!: string[];
  public qualifications!: string[];
  public certifications!: string[];
  public experience!: number;
  public languages!: string[];
  public hourlyRate!: number;
  public sessionTypes!: string[];
  public availability!: object;
  public location?: string;
  public timezone!: string;
  public isOnline!: boolean;
  public isVerified!: boolean;
  public verificationStatus!: 'pending' | 'verified' | 'rejected';
  public verificationDocuments?: string[];
  public rating!: number;
  public totalReviews!: number;
  public totalClients!: number;
  public totalSessions!: number;
  public totalEarnings!: number;
  public responseTime!: number;
  public acceptingNewClients!: boolean;
  public maxActiveClients!: number;
  public currentActiveClients!: number;
  public socialLinks?: object;
  public website?: string;
  public lastActive!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CounselorProfile.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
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
      unique: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    avatar: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    specializations: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    qualifications: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    certifications: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    experience: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    languages: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: ['English'],
    },
    hourlyRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    sessionTypes: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: ['video', 'audio', 'chat'],
    },
    availability: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {},
    },
    location: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    timezone: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'UTC',
    },
    isOnline: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'verified', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    },
    verificationDocuments: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      defaultValue: 0,
    },
    totalReviews: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalClients: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalSessions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalEarnings: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
    responseTime: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    acceptingNewClients: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    maxActiveClients: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
    },
    currentActiveClients: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    socialLinks: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    lastActive: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'counselor_profiles',
    modelName: 'CounselorProfile',
    underscored: true,
  }
);

export default CounselorProfile;
