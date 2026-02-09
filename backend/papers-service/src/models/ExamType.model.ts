import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Exam Type: Board Exam, Semester Exam, Entrance Exam, etc.
export interface ExamTypeAttributes {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  difficulty?: 'easy' | 'medium' | 'hard' | 'expert';
  duration?: string; // e.g., "3 hours"
  totalMarks?: number;
  passingMarks?: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ExamTypeCreationAttributes extends Optional<ExamTypeAttributes, 'id' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class ExamType extends Model<ExamTypeAttributes, ExamTypeCreationAttributes> implements ExamTypeAttributes {
  public id!: string;
  public categoryId!: string;
  public name!: string;
  public slug!: string;
  public description?: string;
  public icon?: string;
  public difficulty?: 'easy' | 'medium' | 'hard' | 'expert';
  public duration?: string;
  public totalMarks?: number;
  public passingMarks?: number;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

ExamType.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'paper_categories',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    icon: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    difficulty: {
      type: DataTypes.ENUM('easy', 'medium', 'hard', 'expert'),
      allowNull: true,
    },
    duration: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    totalMarks: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    passingMarks: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'exam_types',
    timestamps: true,
  }
);

export default ExamType;
