import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfVerifiedStatus, CF_VERIFIED_STATUSES } from './constants';

export interface CfPlacementAttributes {
  id: string;
  collegeId: string;
  programId: string | null;
  academicYear: string;
  medianPackageInr: number | null;
  averagePackageInr: number | null;
  highestPackageInr: number | null;
  placementRatePct: number | null;
  studentsPlaced: number | null;
  studentsGraduated: number | null;
  sourceId: string;
  verifiedStatus: CfVerifiedStatus;
  // Phase 8 & NIRF DCS extensions
  scope?: string | null;
  level?: string | null;
  graduatingBatchYear?: number | null;
  graduates?: number | null;
  placed?: number | null;
  medianSalaryInr?: number | null;
  higherStudies?: number | null;
  intake?: number | null;
  lateralEntry?: number | null;
  amountInWords?: string | null;
  salaryWordsMatched?: boolean | null;
  reviewNeeded?: boolean | null;
  reviewReason?: string | null;
  method?: string | null;
  confidence?: number | null;
  importRunId?: string | null;
  retrievedAt?: Date | null;
  docHash?: string | null;
  sourceRef?: string | null;
  validFrom?: Date | null;
  validTo?: Date | null;
  supersededBy?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfPlacementCreationAttributes = Optional<
  CfPlacementAttributes,
  | 'id'
  | 'programId'
  | 'medianPackageInr'
  | 'averagePackageInr'
  | 'highestPackageInr'
  | 'placementRatePct'
  | 'studentsPlaced'
  | 'studentsGraduated'
  | 'verifiedStatus'
  | 'scope'
  | 'level'
  | 'graduatingBatchYear'
  | 'graduates'
  | 'placed'
  | 'medianSalaryInr'
  | 'higherStudies'
  | 'intake'
  | 'lateralEntry'
  | 'amountInWords'
  | 'salaryWordsMatched'
  | 'reviewNeeded'
  | 'reviewReason'
  | 'method'
  | 'confidence'
  | 'importRunId'
  | 'retrievedAt'
  | 'docHash'
  | 'sourceRef'
  | 'validFrom'
  | 'validTo'
  | 'supersededBy'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfPlacement
  extends Model<CfPlacementAttributes, CfPlacementCreationAttributes>
  implements CfPlacementAttributes
{
  declare id: string;
  declare collegeId: string;
  declare programId: string | null;
  declare academicYear: string;
  declare medianPackageInr: number | null;
  declare averagePackageInr: number | null;
  declare highestPackageInr: number | null;
  declare placementRatePct: number | null;
  declare studentsPlaced: number | null;
  declare studentsGraduated: number | null;
  declare sourceId: string;
  declare verifiedStatus: CfVerifiedStatus;
  declare scope: string | null;
  declare level: string | null;
  declare graduatingBatchYear: number | null;
  declare graduates: number | null;
  declare placed: number | null;
  declare medianSalaryInr: number | null;
  declare higherStudies: number | null;
  declare intake: number | null;
  declare lateralEntry: number | null;
  declare amountInWords: string | null;
  declare salaryWordsMatched: boolean | null;
  declare reviewNeeded: boolean | null;
  declare reviewReason: string | null;
  declare method: string | null;
  declare confidence: number | null;
  declare importRunId: string | null;
  declare retrievedAt: Date | null;
  declare docHash: string | null;
  declare sourceRef: string | null;
  declare validFrom: Date | null;
  declare validTo: Date | null;
  declare supersededBy: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfPlacement.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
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
    academicYear: { type: DataTypes.STRING(20), allowNull: false },
    medianPackageInr: { type: DataTypes.BIGINT, allowNull: true },
    averagePackageInr: { type: DataTypes.BIGINT, allowNull: true },
    highestPackageInr: { type: DataTypes.BIGINT, allowNull: true },
    placementRatePct: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    studentsPlaced: { type: DataTypes.INTEGER, allowNull: true },
    studentsGraduated: { type: DataTypes.INTEGER, allowNull: true },
    sourceId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'RESTRICT',
    },
    verifiedStatus: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'unverified',
      validate: { isIn: [CF_VERIFIED_STATUSES as unknown as string[]] },
    },
    scope: { type: DataTypes.STRING(50), allowNull: true, defaultValue: 'programme' },
    level: { type: DataTypes.STRING(30), allowNull: true },
    graduatingBatchYear: { type: DataTypes.INTEGER, allowNull: true },
    graduates: { type: DataTypes.INTEGER, allowNull: true },
    placed: { type: DataTypes.INTEGER, allowNull: true },
    medianSalaryInr: { type: DataTypes.BIGINT, allowNull: true },
    higherStudies: { type: DataTypes.INTEGER, allowNull: true },
    intake: { type: DataTypes.INTEGER, allowNull: true },
    lateralEntry: { type: DataTypes.INTEGER, allowNull: true },
    amountInWords: { type: DataTypes.STRING(255), allowNull: true },
    salaryWordsMatched: { type: DataTypes.BOOLEAN, allowNull: true, defaultValue: true },
    reviewNeeded: { type: DataTypes.BOOLEAN, allowNull: true, defaultValue: false },
    reviewReason: { type: DataTypes.TEXT, allowNull: true },
    method: { type: DataTypes.STRING(50), allowNull: true },
    confidence: { type: DataTypes.DECIMAL(4, 3), allowNull: true },
    importRunId: { type: DataTypes.UUID, allowNull: true },
    retrievedAt: { type: DataTypes.DATE, allowNull: true },
    docHash: { type: DataTypes.STRING(64), allowNull: true },
    sourceRef: { type: DataTypes.TEXT, allowNull: true },
    validFrom: { type: DataTypes.DATEONLY, allowNull: true },
    validTo: { type: DataTypes.DATEONLY, allowNull: true },
    supersededBy: { type: DataTypes.UUID, allowNull: true },
  },
  {
    sequelize,
    tableName: 'cf_placements',
    underscored: true,
    timestamps: true,
  },
);
