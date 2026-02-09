import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Subject: Mathematics, Physics, Chemistry, etc.
export interface SubjectAttributes {
  id: string;
  name: string;
  slug: string;
  code?: string;
  description?: string;
  icon?: string;
  color?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface SubjectCreationAttributes extends Optional<SubjectAttributes, 'id' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class Subject extends Model<SubjectAttributes, SubjectCreationAttributes> implements SubjectAttributes {
  public id!: string;
  public name!: string;
  public slug!: string;
  public code?: string;
  public description?: string;
  public icon?: string;
  public color?: string;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Subject.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    code: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    icon: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#3B82F6',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'subjects',
    timestamps: true,
  }
);

export default Subject;
