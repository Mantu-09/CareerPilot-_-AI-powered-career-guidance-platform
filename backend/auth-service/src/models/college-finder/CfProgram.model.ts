import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfDegreeLevel, CF_DEGREE_LEVELS } from './constants';

interface CfProgramAttributes {
  id: string;
  collegeId: string;
  programName: string;
  degreeLevel: CfDegreeLevel;
  stream: string | null;
  specialization: string | null;
  durationYears: number | null;
  intake: number | null;
  entranceExams: string[];
  eligibilityText: string | null;
  sourceId: string | null;
  academicYear: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfProgramCreationAttributes = Optional<CfProgramAttributes,
  'id' | 'stream' | 'specialization' | 'durationYears' | 'intake' |
  'entranceExams' | 'eligibilityText' | 'sourceId' | 'academicYear'
>;

export class CfProgram extends Model<CfProgramAttributes, CfProgramCreationAttributes> implements CfProgramAttributes {
  declare id: string;
  declare collegeId: string;
  declare programName: string;
  declare degreeLevel: CfDegreeLevel;
  declare stream: string | null;
  declare specialization: string | null;
  declare durationYears: number | null;
  declare intake: number | null;
  declare entranceExams: string[];
  declare eligibilityText: string | null;
  declare sourceId: string | null;
  declare academicYear: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfProgram.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    collegeId: {
      type: DataTypes.UUID, allowNull: false,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    programName: { type: DataTypes.STRING(500), allowNull: false },
    degreeLevel: {
      type: DataTypes.STRING(20), allowNull: false,
      validate: { isIn: [CF_DEGREE_LEVELS as unknown as string[]] },
    },
    stream: { type: DataTypes.STRING(50), allowNull: true },
    specialization: { type: DataTypes.STRING(300), allowNull: true },
    durationYears: { type: DataTypes.DECIMAL(3, 1), allowNull: true },
    intake: { type: DataTypes.INTEGER, allowNull: true },
    entranceExams: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [] },
    eligibilityText: { type: DataTypes.TEXT, allowNull: true },
    sourceId: {
      type: DataTypes.UUID, allowNull: true,
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'SET NULL',
    },
    academicYear: { type: DataTypes.STRING(20), allowNull: true },
  },
  { sequelize, tableName: 'cf_programs' },
);
