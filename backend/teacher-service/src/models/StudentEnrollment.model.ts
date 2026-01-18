import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Student enrollments in teacher's classes
 */
interface StudentEnrollmentAttributes {
  id: string;
  classId: string;
  teacherId: string;
  studentId: string; // User ID from auth-service
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  enrollmentDate: Date;
  status: string;
  paymentStatus: string;
  totalAmountPaid: number;
  pendingAmount: number;
  sessionsAttended: number;
  sessionsMissed: number;
  currentProgress: number; // percentage
  lastAttendanceDate?: Date;
  notes?: string;
  specialRequirements?: string;
  performanceRating?: number;
  homeworkCompletionRate: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface StudentEnrollmentCreationAttributes extends Optional<StudentEnrollmentAttributes, 
  'id' | 'studentPhone' | 'parentName' | 'parentPhone' | 'parentEmail' | 
  'totalAmountPaid' | 'pendingAmount' | 'sessionsAttended' | 'sessionsMissed' |
  'currentProgress' | 'lastAttendanceDate' | 'notes' | 'specialRequirements' |
  'performanceRating' | 'homeworkCompletionRate' | 'createdAt' | 'updatedAt'> {}

class StudentEnrollment extends Model<StudentEnrollmentAttributes, StudentEnrollmentCreationAttributes> 
  implements StudentEnrollmentAttributes {
  public id!: string;
  public classId!: string;
  public teacherId!: string;
  public studentId!: string;
  public studentName!: string;
  public studentEmail!: string;
  public studentPhone?: string;
  public parentName?: string;
  public parentPhone?: string;
  public parentEmail?: string;
  public enrollmentDate!: Date;
  public status!: string;
  public paymentStatus!: string;
  public totalAmountPaid!: number;
  public pendingAmount!: number;
  public sessionsAttended!: number;
  public sessionsMissed!: number;
  public currentProgress!: number;
  public lastAttendanceDate?: Date;
  public notes?: string;
  public specialRequirements?: string;
  public performanceRating?: number;
  public homeworkCompletionRate!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

StudentEnrollment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    classId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'class_id',
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'teacher_id',
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'student_id',
    },
    studentName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'student_name',
    },
    studentEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'student_email',
    },
    studentPhone: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'student_phone',
    },
    parentName: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'parent_name',
    },
    parentPhone: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'parent_phone',
    },
    parentEmail: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'parent_email',
    },
    enrollmentDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'enrollment_date',
    },
    status: {
      type: DataTypes.ENUM('active', 'paused', 'completed', 'dropped', 'pending'),
      defaultValue: 'pending',
    },
    paymentStatus: {
      type: DataTypes.ENUM('paid', 'partial', 'pending', 'overdue'),
      defaultValue: 'pending',
      field: 'payment_status',
    },
    totalAmountPaid: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      field: 'total_amount_paid',
    },
    pendingAmount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      field: 'pending_amount',
    },
    sessionsAttended: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'sessions_attended',
    },
    sessionsMissed: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'sessions_missed',
    },
    currentProgress: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'current_progress',
    },
    lastAttendanceDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_attendance_date',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    specialRequirements: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'special_requirements',
    },
    performanceRating: {
      type: DataTypes.FLOAT,
      allowNull: true,
      field: 'performance_rating',
    },
    homeworkCompletionRate: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      field: 'homework_completion_rate',
    },
  },
  {
    sequelize,
    tableName: 'student_enrollments',
    timestamps: true,
    underscored: true,
  }
);

export default StudentEnrollment;
