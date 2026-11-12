import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfDegreeLevel, CF_DEGREE_LEVELS } from './constants';

export interface CfProgramAttributes {
  id: string;
  collegeId: string;
  programName: string;
  canonicalProgramId?: string | null;
  canonicalName?: string | null;
  degreeLevel: CfDegreeLevel;
  stream: string | null;
  specialization: string | null;
  durationYears: number | null;
  intake: number | null;
  intakeCurrent?: number | null;
  intakePrevious?: number | null;
  affiliatingBody?: string | null;
  status?: string;
  flags?: Record<string, any>;
  aictePermanentId?: string | null;
  aicteApplicationId?: string | null;
  entranceExams: string[];
  eligibilityText: string | null;
  sourceId: string | null;
  academicYear: string | null;
  verifiedStatus?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfProgramCreationAttributes = Optional<
  CfProgramAttributes,
  | 'id'
  | 'canonicalProgramId'
  | 'canonicalName'
  | 'stream'
  | 'specialization'
  | 'durationYears'
  | 'intake'
  | 'intakeCurrent'
  | 'intakePrevious'
  | 'affiliatingBody'
  | 'status'
  | 'flags'
  | 'aictePermanentId'
  | 'aicteApplicationId'
  | 'entranceExams'
  | 'eligibilityText'
  | 'sourceId'
  | 'academicYear'
  | 'verifiedStatus'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfProgram
  extends Model<CfProgramAttributes, CfProgramCreationAttributes>
  implements CfProgramAttributes
{
  declare id: string;
  declare collegeId: string;
  declare programName: string;
  declare canonicalProgramId: string | null;
  declare canonicalName: string | null;
  declare degreeLevel: CfDegreeLevel;
  declare stream: string | null;
  declare specialization: string | null;
  declare durationYears: number | null;
  declare intake: number | null;
  declare intakeCurrent: number | null;
  declare intakePrevious: number | null;
  declare affiliatingBody: string | null;
  declare status: string;
  declare flags: Record<string, any>;
  declare aictePermanentId: string | null;
  declare aicteApplicationId: string | null;
  declare entranceExams: string[];
  declare eligibilityText: string | null;
  declare sourceId: string | null;
  declare academicYear: string | null;
  declare verifiedStatus: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfProgram.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    programName: {
      type: DataTypes.STRING(500),
      allowNull: false,
      field: 'program_name',
    },
    canonicalProgramId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'canonical_program_id',
      references: { model: 'cf_program_taxonomy', key: 'id' },
      onDelete: 'SET NULL',
    },
    canonicalName: {
      type: DataTypes.STRING(300),
      allowNull: true,
      field: 'canonical_name',
    },
    degreeLevel: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'degree_level',
      validate: { isIn: [CF_DEGREE_LEVELS as unknown as string[]] },
    },
    stream: { type: DataTypes.STRING(50), allowNull: true },
    specialization: { type: DataTypes.STRING(300), allowNull: true },
    durationYears: {
      type: DataTypes.DECIMAL(3, 1),
      allowNull: true,
      field: 'duration_years',
    },
    intake: { type: DataTypes.INTEGER, allowNull: true },
    intakeCurrent: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'intake_current',
    },
    intakePrevious: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'intake_previous',
    },
    affiliatingBody: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'affiliating_body',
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
    aictePermanentId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'aicte_permanent_id',
    },
    aicteApplicationId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'aicte_application_id',
    },
    entranceExams: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      allowNull: false,
      defaultValue: [],
      field: 'entrance_exams',
    },
    eligibilityText: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'eligibility_text',
    },
    sourceId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'source_id',
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'SET NULL',
    },
    academicYear: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'academic_year',
    },
    verifiedStatus: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'verified_status',
      defaultValue: 'unverified',
    },
  },
  {
    sequelize,
    tableName: 'cf_programs',
    underscored: true,
  },
);
