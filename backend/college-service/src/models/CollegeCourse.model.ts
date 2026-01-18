import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * CollegeCourse Attributes Interface
 */
interface CollegeCourseAttributes {
  id: string;
  college_id: string;
  name: string;
  degree_type: 'undergraduate' | 'postgraduate' | 'diploma' | 'doctorate' | 'certificate';
  duration_years: number;
  department?: string;
  specialization?: string;
  seats?: number;
  fee_total?: number;
  fee_per_year?: number;
  fee_currency: string;
  eligibility?: string;
  entrance_exams?: string; // JSON array
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

interface CollegeCourseCreationAttributes extends Optional<CollegeCourseAttributes, 
  'id' | 'fee_currency' | 'is_active' | 'created_at' | 'updated_at'> {}

/**
 * CollegeCourse Model
 */
class CollegeCourse extends Model<CollegeCourseAttributes, CollegeCourseCreationAttributes> 
  implements CollegeCourseAttributes {
  
  public id!: string;
  public college_id!: string;
  public name!: string;
  public degree_type!: 'undergraduate' | 'postgraduate' | 'diploma' | 'doctorate' | 'certificate';
  public duration_years!: number;
  public department?: string;
  public specialization?: string;
  public seats?: number;
  public fee_total?: number;
  public fee_per_year?: number;
  public fee_currency!: string;
  public eligibility?: string;
  public entrance_exams?: string;
  public is_active!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  /**
   * Get entrance exams as array
   */
  public getEntranceExams(): string[] {
    if (!this.entrance_exams) return [];
    try {
      return JSON.parse(this.entrance_exams);
    } catch {
      return [];
    }
  }
}

/**
 * Initialize CollegeCourse Model
 */
CollegeCourse.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    college_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    degree_type: {
      type: DataTypes.ENUM('undergraduate', 'postgraduate', 'diploma', 'doctorate', 'certificate'),
      allowNull: false,
    },
    duration_years: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    department: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    specialization: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    seats: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    fee_total: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    fee_per_year: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    fee_currency: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'INR',
    },
    eligibility: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    entrance_exams: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of entrance exams',
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: 'CollegeCourse',
    tableName: 'college_courses',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['college_id'] },
      { fields: ['degree_type'] },
    ],
  }
);

export default CollegeCourse;
