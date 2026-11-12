import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfApplicationDeadlineAttributes {
  id: string;
  collegeId: string;
  admissionCycle: string;
  examName?: string | null;
  applicationStartDate?: Date | null;
  applicationEndDate: Date;
  examDate?: Date | null;
  sourceUrl: string;
  sourceCheckedAt: Date;
  notes?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfApplicationDeadlineCreationAttributes = Optional<
  CfApplicationDeadlineAttributes,
  | 'id'
  | 'examName'
  | 'applicationStartDate'
  | 'examDate'
  | 'notes'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfApplicationDeadline
  extends Model<CfApplicationDeadlineAttributes, CfApplicationDeadlineCreationAttributes>
  implements CfApplicationDeadlineAttributes
{
  declare id: string;
  declare collegeId: string;
  declare admissionCycle: string;
  declare examName: string | null;
  declare applicationStartDate: Date | null;
  declare applicationEndDate: Date;
  declare examDate: Date | null;
  declare sourceUrl: string;
  declare sourceCheckedAt: Date;
  declare notes: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfApplicationDeadline.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
    },
    admissionCycle: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'admission_cycle',
    },
    examName: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'exam_name',
    },
    applicationStartDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'application_start_date',
    },
    applicationEndDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'application_end_date',
    },
    examDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'exam_date',
    },
    sourceUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'source_url',
    },
    sourceCheckedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'source_checked_at',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'cf_application_deadlines',
    timestamps: true,
    underscored: true,
  }
);
