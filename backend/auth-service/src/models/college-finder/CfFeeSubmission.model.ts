import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface FeeComponentEntry {
  component: 'tuition' | 'admission_one_time' | 'hostel' | 'mess' | 'exam' | 'caution_deposit' | 'other';
  amountInr: number;
  period: 'year' | 'semester' | 'one_time';
  categoryRule: 'general' | 'sc_st' | 'ews' | 'tfws' | 'nri' | 'management_quota';
  quota?: string | null;
  description?: string;
}

export interface FeeWaiverRule {
  categoryRule: string;
  waiverPct: number;
  condition: string;
  source: string;
}

export interface CfFeeSubmissionAttributes {
  id: string;
  collegeId: string;
  programId?: string | null;
  academicYear: string;
  sourceType: string;
  sourceUrl?: string | null;
  docHash?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  statedTotalInr?: number | null;
  calculatedTotalInr?: number | null;
  discrepancyPct?: number | null;
  componentsJson: FeeComponentEntry[];
  waiverRulesJson: FeeWaiverRule[];
  reviewerId?: string | null;
  reviewerNotes?: string | null;
  reviewedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfFeeSubmissionCreationAttributes = Optional<
  CfFeeSubmissionAttributes,
  | 'id'
  | 'programId'
  | 'sourceUrl'
  | 'docHash'
  | 'status'
  | 'statedTotalInr'
  | 'calculatedTotalInr'
  | 'discrepancyPct'
  | 'componentsJson'
  | 'waiverRulesJson'
  | 'reviewerId'
  | 'reviewerNotes'
  | 'reviewedAt'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfFeeSubmission
  extends Model<CfFeeSubmissionAttributes, CfFeeSubmissionCreationAttributes>
  implements CfFeeSubmissionAttributes
{
  declare id: string;
  declare collegeId: string;
  declare programId: string | null;
  declare academicYear: string;
  declare sourceType: string;
  declare sourceUrl: string | null;
  declare docHash: string | null;
  declare status: 'pending' | 'approved' | 'rejected';
  declare statedTotalInr: number | null;
  declare calculatedTotalInr: number | null;
  declare discrepancyPct: number | null;
  declare componentsJson: FeeComponentEntry[];
  declare waiverRulesJson: FeeWaiverRule[];
  declare reviewerId: string | null;
  declare reviewerNotes: string | null;
  declare reviewedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfFeeSubmission.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    programId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'cf_programs', key: 'id' },
      onDelete: 'SET NULL',
    },
    academicYear: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    sourceType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'pdf',
    },
    sourceUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    docHash: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'approved', 'rejected']],
      },
    },
    statedTotalInr: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    calculatedTotalInr: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    discrepancyPct: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    componentsJson: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    waiverRulesJson: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    reviewerId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    reviewerNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'cf_fee_submissions',
    underscored: true,
    timestamps: true,
  },
);
