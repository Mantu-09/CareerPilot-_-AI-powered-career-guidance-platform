import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface PaperRequestAttributes {
  id: string;
  title: string;           // What the student wants (e.g. "NEET 2019 Biology")
  examName?: string;       // Exam name (e.g. "NEET", "JEE Mains")
  subject?: string;        // Subject name
  year?: number;
  categorySlug?: string;   // school | college | competitive
  description?: string;    // Additional details from the student
  requestedBy?: string;    // userId (optional — even guests can request)
  upvotes: number;
  status: 'pending' | 'in_progress' | 'fulfilled' | 'rejected';
  adminNote?: string;      // Admin response note
  createdAt?: Date;
  updatedAt?: Date;
}

interface PaperRequestCreationAttributes
  extends Optional<PaperRequestAttributes, 'id' | 'upvotes' | 'status'> {}

class PaperRequest
  extends Model<PaperRequestAttributes, PaperRequestCreationAttributes>
  implements PaperRequestAttributes {
  public id!: string;
  public title!: string;
  public examName?: string;
  public subject?: string;
  public year?: number;
  public categorySlug?: string;
  public description?: string;
  public requestedBy?: string;
  public upvotes!: number;
  public status!: 'pending' | 'in_progress' | 'fulfilled' | 'rejected';
  public adminNote?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

PaperRequest.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(300),
      allowNull: false,
      validate: { notEmpty: true, len: [5, 300] },
    },
    examName: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    subject: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    categorySlug: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    requestedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    upvotes: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'in_progress', 'fulfilled', 'rejected'),
      defaultValue: 'pending',
      allowNull: false,
    },
    adminNote: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'paper_requests',
    modelName: 'PaperRequest',
    indexes: [
      { fields: ['status'] },
      { fields: ['upvotes'] },
      { fields: ['categorySlug'] },
    ],
  }
);

export default PaperRequest;
