import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfProgramIntakeHistoryAttributes {
  id: string;
  programId: string;
  collegeId: string;
  academicYear: string;
  intake: number;
  intakePrevious?: number | null;
  status: string;
  flags: Record<string, any>;
  sourceId?: string | null;
  docHash?: string | null;
  method: string;
  verifiedStatus: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfProgramIntakeHistoryCreationAttributes = Optional<
  CfProgramIntakeHistoryAttributes,
  | 'id'
  | 'intakePrevious'
  | 'status'
  | 'flags'
  | 'sourceId'
  | 'docHash'
  | 'method'
  | 'verifiedStatus'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfProgramIntakeHistory
  extends Model<CfProgramIntakeHistoryAttributes, CfProgramIntakeHistoryCreationAttributes>
  implements CfProgramIntakeHistoryAttributes
{
  declare id: string;
  declare programId: string;
  declare collegeId: string;
  declare academicYear: string;
  declare intake: number;
  declare intakePrevious: number | null;
  declare status: string;
  declare flags: Record<string, any>;
  declare sourceId: string | null;
  declare docHash: string | null;
  declare method: string;
  declare verifiedStatus: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfProgramIntakeHistory.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    programId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'program_id',
      references: { model: 'cf_programs', key: 'id' },
      onDelete: 'CASCADE',
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    academicYear: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'academic_year',
    },
    intake: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    intakePrevious: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'intake_previous',
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'approved',
    },
    flags: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    sourceId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'source_id',
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'SET NULL',
    },
    docHash: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: 'doc_hash',
    },
    method: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'aicte_eoa',
    },
    verifiedStatus: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'unverified',
      field: 'verified_status',
    },
  },
  {
    sequelize,
    tableName: 'cf_program_intake_history',
    underscored: true,
    indexes: [
      {
        fields: ['program_id', 'academic_year'],
        name: 'idx_cf_intake_hist_prog_year',
      },
      {
        fields: ['college_id'],
        name: 'idx_cf_intake_hist_college',
      },
    ],
  },
);
