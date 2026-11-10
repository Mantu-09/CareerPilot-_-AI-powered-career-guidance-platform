import { DataTypes, Model, Optional } from 'sequelize';
import { CfVerifiedStatus, CF_VERIFIED_STATUSES } from './constants';
import sequelize from '../../config/database';

interface CfRankingAttributes {
  id: string;
  collegeId: string;
  rankingBody: string;
  year: number;
  category: string;
  rank: number | null;
  rankBand: string | null;
  score: number | null;
  sourceId: string | null;
  verifiedStatus: CfVerifiedStatus;
  isFixture?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfRankingCreationAttributes = Optional<CfRankingAttributes,
  'id' | 'rankingBody' | 'rank' | 'rankBand' | 'score' | 'sourceId' | 'verifiedStatus' | 'isFixture'
>;

export class CfRanking extends Model<CfRankingAttributes, CfRankingCreationAttributes> implements CfRankingAttributes {
  declare id: string;
  declare collegeId: string;
  declare rankingBody: string;
  declare year: number;
  declare category: string;
  declare rank: number | null;
  declare rankBand: string | null;
  declare score: number | null;
  declare sourceId: string | null;
  declare verifiedStatus: CfVerifiedStatus;
  declare isFixture: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfRanking.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    collegeId: {
      type: DataTypes.UUID, allowNull: false,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    rankingBody: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'NIRF' },
    year: { type: DataTypes.INTEGER, allowNull: false },
    category: { type: DataTypes.STRING(100), allowNull: false },
    rank: { type: DataTypes.INTEGER, allowNull: true },
    rankBand: { type: DataTypes.STRING(50), allowNull: true },
    score: { type: DataTypes.DECIMAL(6, 2), allowNull: true },
    sourceId: {
      type: DataTypes.UUID, allowNull: true,
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'SET NULL',
    },
    verifiedStatus: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'official_source',
      validate: { isIn: [CF_VERIFIED_STATUSES as unknown as string[]] },
    },
    isFixture: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_fixture',
    },
  },
  {
    sequelize,
    tableName: 'cf_rankings',
    indexes: [
      { unique: true, fields: ['college_id', 'ranking_body', 'year', 'category'], name: 'idx_cf_rankings_unique' },
    ],
  },
);
