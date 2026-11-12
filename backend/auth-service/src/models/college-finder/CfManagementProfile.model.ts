import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import type { CfSource } from './CfSource.model';

export interface CfManagementProfileAttributes {
  id: string;
  collegeId: string;
  programId: string | null;
  programName: string;
  academicYear: string;
  examCode: string;
  minOverallPercentile: number;
  minVarcPercentile?: number | null;
  minDilrPercentile?: number | null;
  minQaPercentile?: number | null;
  medianWorkExMonths?: number | null;
  workEx25thPercentileMonths?: number | null;
  workEx75thPercentileMonths?: number | null;
  genderDiversityPct?: number | null;
  academicDiversityPct?: number | null;
  medianUgScorePct?: number | null;
  batchSize?: number | null;
  thresholdNotice: string;
  selectionCriteriaSummary?: string | null;
  sourceId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfManagementProfileCreationAttributes = Optional<
  CfManagementProfileAttributes,
  | 'id'
  | 'programId'
  | 'minVarcPercentile'
  | 'minDilrPercentile'
  | 'minQaPercentile'
  | 'medianWorkExMonths'
  | 'workEx25thPercentileMonths'
  | 'workEx75thPercentileMonths'
  | 'genderDiversityPct'
  | 'academicDiversityPct'
  | 'medianUgScorePct'
  | 'batchSize'
  | 'thresholdNotice'
  | 'selectionCriteriaSummary'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfManagementProfile
  extends Model<CfManagementProfileAttributes, CfManagementProfileCreationAttributes>
  implements CfManagementProfileAttributes
{
  declare id: string;
  declare collegeId: string;
  declare programId: string | null;
  declare programName: string;
  declare academicYear: string;
  declare examCode: string;
  declare minOverallPercentile: number;
  declare minVarcPercentile: number | null;
  declare minDilrPercentile: number | null;
  declare minQaPercentile: number | null;
  declare medianWorkExMonths: number | null;
  declare workEx25thPercentileMonths: number | null;
  declare workEx75thPercentileMonths: number | null;
  declare genderDiversityPct: number | null;
  declare academicDiversityPct: number | null;
  declare medianUgScorePct: number | null;
  declare batchSize: number | null;
  declare thresholdNotice: string;
  declare selectionCriteriaSummary: string | null;
  declare sourceId: string;
  declare readonly source?: CfSource;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfManagementProfile.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    programId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'program_id',
      references: { model: 'cf_programs', key: 'id' },
      onDelete: 'SET NULL',
    },
    programName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'program_name',
    },
    academicYear: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'academic_year',
    },
    examCode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'CAT',
      field: 'exam_code',
    },
    minOverallPercentile: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      field: 'min_overall_percentile',
    },
    minVarcPercentile: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'min_varc_percentile',
    },
    minDilrPercentile: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'min_dilr_percentile',
    },
    minQaPercentile: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'min_qa_percentile',
    },
    medianWorkExMonths: {
      type: DataTypes.DECIMAL(4, 1),
      allowNull: true,
      field: 'median_work_ex_months',
    },
    workEx25thPercentileMonths: {
      type: DataTypes.DECIMAL(4, 1),
      allowNull: true,
      field: 'work_ex_25th_percentile_months',
    },
    workEx75thPercentileMonths: {
      type: DataTypes.DECIMAL(4, 1),
      allowNull: true,
      field: 'work_ex_75th_percentile_months',
    },
    genderDiversityPct: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'gender_diversity_pct',
    },
    academicDiversityPct: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'academic_diversity_pct',
    },
    medianUgScorePct: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'median_ug_score_pct',
    },
    batchSize: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'batch_size',
    },
    thresholdNotice: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: 'shortlisting threshold, not an admission guarantee',
      field: 'threshold_notice',
    },
    selectionCriteriaSummary: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'selection_criteria_summary',
    },
    sourceId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'source_id',
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'RESTRICT',
    },
  },
  {
    sequelize,
    tableName: 'cf_management_profiles',
    timestamps: true,
    underscored: true,
  },
);
