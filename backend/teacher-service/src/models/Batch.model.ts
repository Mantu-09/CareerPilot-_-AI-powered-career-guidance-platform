import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Batch model — a teacher can have multiple batches (e.g. "Class 10 Maths 2026")
 */
interface BatchAttributes {
  id: string;
  teacherId: string;
  batchName: string;
  year: number;
  subject?: string;
  description?: string;
  maxStudents?: number;
  status: string; // 'active' | 'completed' | 'archived'
  createdAt?: Date;
  updatedAt?: Date;
}

interface BatchCreationAttributes extends Optional<BatchAttributes,
  'id' | 'subject' | 'description' | 'maxStudents' | 'status' | 'createdAt' | 'updatedAt'> {}

class Batch extends Model<BatchAttributes, BatchCreationAttributes> implements BatchAttributes {
  public id!: string;
  public teacherId!: string;
  public batchName!: string;
  public year!: number;
  public subject?: string;
  public description?: string;
  public maxStudents?: number;
  public status!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Batch.init(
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
    batchName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'batch_name',
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    subject: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    maxStudents: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'max_students',
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'archived'),
      defaultValue: 'active',
    },
  },
  {
    sequelize,
    tableName: 'teacher_batches',
    timestamps: true,
    underscored: true,
  }
);

export default Batch;
