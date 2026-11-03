import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfMatchStatus, CF_MATCH_STATUSES } from './constants';

interface CfMatchCandidateAttributes {
  id: string;
  incomingName: string;
  incomingState: string | null;
  incomingDistrict: string | null;
  incomingSource: string;
  incomingPayload: object | null;
  suggestedCollegeId: string | null;
  similarity: number | null;
  status: CfMatchStatus;
  reviewedBy: string | null;
  reviewedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfMatchCandidateCreationAttributes = Optional<CfMatchCandidateAttributes,
  'id' | 'incomingState' | 'incomingDistrict' | 'incomingPayload' |
  'suggestedCollegeId' | 'similarity' | 'status' | 'reviewedBy' | 'reviewedAt'
>;

export class CfMatchCandidate extends Model<CfMatchCandidateAttributes, CfMatchCandidateCreationAttributes> implements CfMatchCandidateAttributes {
  declare id: string;
  declare incomingName: string;
  declare incomingState: string | null;
  declare incomingDistrict: string | null;
  declare incomingSource: string;
  declare incomingPayload: object | null;
  declare suggestedCollegeId: string | null;
  declare similarity: number | null;
  declare status: CfMatchStatus;
  declare reviewedBy: string | null;
  declare reviewedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfMatchCandidate.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    incomingName: { type: DataTypes.STRING(500), allowNull: false },
    incomingState: { type: DataTypes.STRING(100), allowNull: true },
    incomingDistrict: { type: DataTypes.STRING(100), allowNull: true },
    incomingSource: { type: DataTypes.STRING(50), allowNull: false },
    incomingPayload: { type: DataTypes.JSONB, allowNull: true },
    suggestedCollegeId: {
      type: DataTypes.UUID, allowNull: true,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'SET NULL',
    },
    similarity: { type: DataTypes.DECIMAL(5, 4), allowNull: true },
    status: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pending',
      validate: { isIn: [CF_MATCH_STATUSES as unknown as string[]] },
    },
    reviewedBy: { type: DataTypes.UUID, allowNull: true },
    reviewedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'cf_match_candidates' },
);
