import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfVerifiedStatus, CF_VERIFIED_STATUSES } from './constants';

interface CfPlacementAttributes {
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
  createdAt?: Date;
  updatedAt?: Date;
}

type CfPlacementCreationAttributes = Optional<CfPlacementAttributes,
  'id' | 'programId' | 'medianPackageInr' | 'averagePackageInr' | 'highestPackageInr' |
  'placementRatePct' | 'studentsPlaced' | 'studentsGraduated' | 'verifiedStatus'
>;

export class CfPlacement extends Model<CfPlacementAttributes, CfPlacementCreationAttributes> implements CfPlacementAttributes {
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
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfPlacement.init(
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
    medianPackageInr: { type: DataTypes.BIGINT, allowNull: true },
    averagePackageInr: { type: DataTypes.BIGINT, allowNull: true },
    highestPackageInr: { type: DataTypes.BIGINT, allowNull: true },
    placementRatePct: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    studentsPlaced: { type: DataTypes.INTEGER, allowNull: true },
    studentsGraduated: { type: DataTypes.INTEGER, allowNull: true },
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
  { sequelize, tableName: 'cf_placements' },
);
