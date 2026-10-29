import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfVerifiedStatus, CF_VERIFIED_STATUSES } from './constants';

interface CfCutoffAttributes {
  id: string;
  collegeId: string;
  programId: string | null;
  programNameRaw: string;
  exam: string;
  counsellingBody: string | null;
  year: number;
  round: string | null;
  quota: string | null;
  seatCategory: string | null;
  genderPool: string | null;
  openingRank: number | null;
  closingRank: number | null;
  sourceId: string;
  verifiedStatus: CfVerifiedStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfCutoffCreationAttributes = Optional<CfCutoffAttributes,
  'id' | 'programId' | 'counsellingBody' | 'round' | 'quota' |
  'seatCategory' | 'genderPool' | 'openingRank' | 'closingRank' | 'verifiedStatus'
>;

export class CfCutoff extends Model<CfCutoffAttributes, CfCutoffCreationAttributes> implements CfCutoffAttributes {
  declare id: string;
  declare collegeId: string;
  declare programId: string | null;
  declare programNameRaw: string;
  declare exam: string;
  declare counsellingBody: string | null;
  declare year: number;
  declare round: string | null;
  declare quota: string | null;
  declare seatCategory: string | null;
  declare genderPool: string | null;
  declare openingRank: number | null;
  declare closingRank: number | null;
  declare sourceId: string;
  declare verifiedStatus: CfVerifiedStatus;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCutoff.init(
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
    programNameRaw: { type: DataTypes.STRING(500), allowNull: false },
    exam: { type: DataTypes.STRING(100), allowNull: false },
    counsellingBody: { type: DataTypes.STRING(100), allowNull: true },
    year: { type: DataTypes.INTEGER, allowNull: false },
    round: { type: DataTypes.STRING(30), allowNull: true },
    quota: { type: DataTypes.STRING(50), allowNull: true },
    seatCategory: { type: DataTypes.STRING(50), allowNull: true },
    genderPool: { type: DataTypes.STRING(30), allowNull: true },
    openingRank: { type: DataTypes.INTEGER, allowNull: true },
    closingRank: { type: DataTypes.INTEGER, allowNull: true },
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
  { sequelize, tableName: 'cf_cutoffs' },
);
