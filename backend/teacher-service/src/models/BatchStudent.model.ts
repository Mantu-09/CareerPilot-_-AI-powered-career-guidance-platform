import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * BatchStudent model — students enrolled in a batch with fee tracking
 */
interface BatchStudentAttributes {
  id: string;
  batchId: string;
  teacherId: string;
  studentName: string;
  studentEmail?: string;
  studentPhone?: string;
  parentName?: string;
  parentPhone?: string;
  rollNumber?: string;
  totalFee: number;
  paidFee: number;
  remainingFee: number;
  paymentStatus: string; // 'paid' | 'partial' | 'pending' | 'overdue'
  status: string; // 'active' | 'dropped' | 'completed'
  joinedDate: Date;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface BatchStudentCreationAttributes extends Optional<BatchStudentAttributes,
  'id' | 'studentEmail' | 'studentPhone' | 'parentName' | 'parentPhone' |
  'rollNumber' | 'paidFee' | 'remainingFee' | 'paymentStatus' | 'status' |
  'notes' | 'createdAt' | 'updatedAt'> {}

class BatchStudent extends Model<BatchStudentAttributes, BatchStudentCreationAttributes>
  implements BatchStudentAttributes {
  public id!: string;
  public batchId!: string;
  public teacherId!: string;
  public studentName!: string;
  public studentEmail?: string;
  public studentPhone?: string;
  public parentName?: string;
  public parentPhone?: string;
  public rollNumber?: string;
  public totalFee!: number;
  public paidFee!: number;
  public remainingFee!: number;
  public paymentStatus!: string;
  public status!: string;
  public joinedDate!: Date;
  public notes?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

BatchStudent.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    batchId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'batch_id',
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'teacher_id',
    },
    studentName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'student_name',
    },
    studentEmail: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'student_email',
    },
    studentPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'student_phone',
    },
    parentName: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'parent_name',
    },
    parentPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'parent_phone',
    },
    rollNumber: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'roll_number',
    },
    totalFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'total_fee',
    },
    paidFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'paid_fee',
    },
    remainingFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'remaining_fee',
    },
    paymentStatus: {
      type: DataTypes.ENUM('paid', 'partial', 'pending', 'overdue'),
      defaultValue: 'pending',
      field: 'payment_status',
    },
    status: {
      type: DataTypes.ENUM('active', 'dropped', 'completed'),
      defaultValue: 'active',
    },
    joinedDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'joined_date',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'batch_students',
    timestamps: true,
    underscored: true,
  }
);

export default BatchStudent;
