import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Classes model for teacher's classes/courses
 */
interface ClassAttributes {
  id: string;
  teacherId: string;
  title: string;
  description: string;
  subject: string;
  grade: string;
  classType: string; // 'individual', 'group', 'batch'
  mode: string; // 'online', 'offline', 'hybrid'
  maxStudents: number;
  currentEnrollment: number;
  pricePerSession: number;
  pricePerMonth?: number;
  duration: number; // in minutes
  totalSessions?: number;
  sessionsCompleted: number;
  schedule: string; // JSON object with recurring schedule
  startDate?: Date;
  endDate?: Date;
  meetingLink?: string;
  location?: string;
  syllabus?: string; // JSON array
  prerequisites?: string;
  materials: string; // JSON array of resources
  status: string;
  averageRating: number;
  totalReviews: number;
  thumbnail?: string;
  tags: string; // JSON array
  isPublished: boolean;
  isFeatured: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ClassCreationAttributes extends Optional<ClassAttributes, 
  'id' | 'currentEnrollment' | 'pricePerMonth' | 'totalSessions' | 'sessionsCompleted' |
  'startDate' | 'endDate' | 'meetingLink' | 'location' | 'syllabus' | 'prerequisites' |
  'materials' | 'status' | 'averageRating' | 'totalReviews' | 'thumbnail' | 'tags' |
  'isPublished' | 'isFeatured' | 'createdAt' | 'updatedAt'> {}

class Class extends Model<ClassAttributes, ClassCreationAttributes> implements ClassAttributes {
  public id!: string;
  public teacherId!: string;
  public title!: string;
  public description!: string;
  public subject!: string;
  public grade!: string;
  public classType!: string;
  public mode!: string;
  public maxStudents!: number;
  public currentEnrollment!: number;
  public pricePerSession!: number;
  public pricePerMonth?: number;
  public duration!: number;
  public totalSessions?: number;
  public sessionsCompleted!: number;
  public schedule!: string;
  public startDate?: Date;
  public endDate?: Date;
  public meetingLink?: string;
  public location?: string;
  public syllabus?: string;
  public prerequisites?: string;
  public materials!: string;
  public status!: string;
  public averageRating!: number;
  public totalReviews!: number;
  public thumbnail?: string;
  public tags!: string;
  public isPublished!: boolean;
  public isFeatured!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Class.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'teacher_id',
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    subject: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    grade: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    classType: {
      type: DataTypes.ENUM('individual', 'group', 'batch'),
      allowNull: false,
      defaultValue: 'individual',
      field: 'class_type',
    },
    mode: {
      type: DataTypes.ENUM('online', 'offline', 'hybrid'),
      allowNull: false,
      defaultValue: 'online',
    },
    maxStudents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: 'max_students',
    },
    currentEnrollment: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'current_enrollment',
    },
    pricePerSession: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'price_per_session',
    },
    pricePerMonth: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'price_per_month',
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 60,
    },
    totalSessions: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'total_sessions',
    },
    sessionsCompleted: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'sessions_completed',
    },
    schedule: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON object with day, time slots',
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'start_date',
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'end_date',
    },
    meetingLink: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'meeting_link',
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    syllabus: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    prerequisites: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    materials: {
      type: DataTypes.TEXT,
      defaultValue: '[]',
    },
    status: {
      type: DataTypes.ENUM('draft', 'active', 'paused', 'completed', 'cancelled'),
      defaultValue: 'draft',
    },
    averageRating: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      field: 'average_rating',
    },
    totalReviews: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_reviews',
    },
    thumbnail: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    tags: {
      type: DataTypes.TEXT,
      defaultValue: '[]',
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_published',
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_featured',
    },
  },
  {
    sequelize,
    tableName: 'classes',
    timestamps: true,
    underscored: true,
  }
);

export default Class;
