import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfVerifiedStatus, CF_VERIFIED_STATUSES } from './constants';

interface CfCutoffAttributes {
  id: string;
  collegeId: string;
  programId: string | null;
  programNameRaw: string;
  exam: string;
  examCode?: string | null;
  counsellingBody: string | null;
  year: number;
  round: string | null;
  quota: string | null;
  seatCategory: string | null;
  seatType?: string | null;
  genderPool: string | null;
  openingRank: number | null;
  closingRank: number | null;
  openingScore?: number | null;
  closingScore?: number | null;
  rankKind?: string | null;
  cutoffMethod?: string | null;
  sourceId: string;
  verifiedStatus: CfVerifiedStatus;
  isPreparatory?: boolean;
  rankBasis?: 'common_rank' | 'category_rank' | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfCutoffCreationAttributes = Optional<CfCutoffAttributes,
  'id' | 'programId' | 'examCode' | 'counsellingBody' | 'round' | 'quota' |
  'seatCategory' | 'seatType' | 'genderPool' | 'openingRank' | 'closingRank' |
  'openingScore' | 'closingScore' | 'rankKind' | 'cutoffMethod' |
  'verifiedStatus' | 'isPreparatory' | 'rankBasis'
>;

export class CfCutoff extends Model<CfCutoffAttributes, CfCutoffCreationAttributes> implements CfCutoffAttributes {
  declare id: string;
  declare collegeId: string;
  declare programId: string | null;
  declare programNameRaw: string;
  declare exam: string;
  declare examCode: string | null;
  declare counsellingBody: string | null;
  declare year: number;
  declare round: string | null;
  declare quota: string | null;
  declare seatCategory: string | null;
  declare seatType: string | null;
  declare genderPool: string | null;
  declare openingRank: number | null;
  declare closingRank: number | null;
  declare openingScore: number | null;
  declare closingScore: number | null;
  declare rankKind: string | null;
  declare cutoffMethod: string | null;
  declare sourceId: string;
  declare verifiedStatus: CfVerifiedStatus;
  declare isPreparatory: boolean;
  declare rankBasis: 'common_rank' | 'category_rank' | null;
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
    examCode: { type: DataTypes.STRING(50), allowNull: true, field: 'exam_code' },
    counsellingBody: { type: DataTypes.STRING(100), allowNull: true },
    year: { type: DataTypes.INTEGER, allowNull: false },
    round: { type: DataTypes.STRING(30), allowNull: true },
    quota: { type: DataTypes.STRING(200), allowNull: true },
    seatCategory: { type: DataTypes.STRING(100), allowNull: true },
    seatType: { type: DataTypes.STRING(50), allowNull: true, field: 'seat_type' },
    genderPool: { type: DataTypes.STRING(30), allowNull: true },
    openingRank: { type: DataTypes.INTEGER, allowNull: true },
    closingRank: { type: DataTypes.INTEGER, allowNull: true },
    openingScore: { type: DataTypes.DECIMAL(7, 3), allowNull: true, field: 'opening_score' },
    closingScore: { type: DataTypes.DECIMAL(7, 3), allowNull: true, field: 'closing_score' },
    rankKind: { type: DataTypes.STRING(50), allowNull: true, field: 'rank_kind' },
    cutoffMethod: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'official',
      field: 'cutoff_method',
    },
    sourceId: {
      type: DataTypes.UUID, allowNull: false,
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'RESTRICT',
    },
    isPreparatory: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_preparatory' },
    rankBasis: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: 'rank_basis',
      validate: { isIn: [['common_rank', 'category_rank']] },
    },
    verifiedStatus: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'unverified',
      validate: { isIn: [CF_VERIFIED_STATUSES as unknown as string[]] },
    },
  },
  { sequelize, tableName: 'cf_cutoffs' },
);
