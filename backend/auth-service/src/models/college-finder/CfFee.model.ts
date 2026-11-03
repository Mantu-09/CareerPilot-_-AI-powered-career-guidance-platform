import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfFeeType, CfStudentCategory, CfVerifiedStatus, CF_FEE_TYPES, CF_STUDENT_CATEGORIES, CF_VERIFIED_STATUSES } from './constants';

interface CfFeeAttributes {
  id: string;
  collegeId: string;
  programId: string | null;
  academicYear: string;
  feeType: CfFeeType;
  amountInr: number;
  studentCategory: CfStudentCategory;
  sourceId: string;
  verifiedStatus: CfVerifiedStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfFeeCreationAttributes = Optional<CfFeeAttributes,
  'id' | 'programId' | 'studentCategory' | 'verifiedStatus'
>;

export class CfFee extends Model<CfFeeAttributes, CfFeeCreationAttributes> implements CfFeeAttributes {
  declare id: string;
  declare collegeId: string;
  declare programId: string | null;
  declare academicYear: string;
  declare feeType: CfFeeType;
  declare amountInr: number;
  declare studentCategory: CfStudentCategory;
  declare sourceId: string;
  declare verifiedStatus: CfVerifiedStatus;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfFee.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    collegeId: {
      type: DataTypes.UUID, allowNull: false,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    programId: {
      type: DataTypes.UUID, allowNull: true,
      references: { model: 'cf_programs', key: 'id' },
      onDelete: 'SET NULL',
    },
    academicYear: { type: DataTypes.STRING(20), allowNull: false },
    feeType: {
      type: DataTypes.STRING(30), allowNull: false,
      validate: { isIn: [CF_FEE_TYPES as unknown as string[]] },
    },
    amountInr: { type: DataTypes.BIGINT, allowNull: false },
    studentCategory: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'all',
      validate: { isIn: [CF_STUDENT_CATEGORIES as unknown as string[]] },
    },
    sourceId: {
      type: DataTypes.UUID, allowNull: false,
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'RESTRICT',
    },
    verifiedStatus: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'unverified',
      validate: { isIn: [CF_VERIFIED_STATUSES as unknown as string[]] },
    },
  },
  { sequelize, tableName: 'cf_fees' },
);
