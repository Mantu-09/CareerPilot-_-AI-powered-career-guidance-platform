import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfAiUsageAttributes {
  id: string;
  userId: string | null;
  endpoint: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  latencyMs: number;
  aiMode: string;
  status: string;
  createdAt?: Date;
}

export type CfAiUsageCreationAttributes = Optional<
  CfAiUsageAttributes,
  'id' | 'userId' | 'promptTokens' | 'completionTokens' | 'totalTokens' | 'latencyMs' | 'createdAt'
>;

export class CfAiUsage
  extends Model<CfAiUsageAttributes, CfAiUsageCreationAttributes>
  implements CfAiUsageAttributes
{
  declare id: string;
  declare userId: string | null;
  declare endpoint: string;
  declare promptTokens: number;
  declare completionTokens: number;
  declare totalTokens: number;
  declare latencyMs: number;
  declare aiMode: string;
  declare status: string;
  declare readonly createdAt: Date;
}

CfAiUsage.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    endpoint: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    promptTokens: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    completionTokens: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalTokens: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    latencyMs: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    aiMode: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'fallback',
    },
    status: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'success',
    },
  },
  {
    sequelize,
    tableName: 'cf_ai_usage',
    updatedAt: false, // Usage logs are immutable append-only
    indexes: [
      {
        fields: ['user_id'],
        name: 'idx_cf_ai_usage_user_id',
      },
      {
        fields: ['created_at'],
        name: 'idx_cf_ai_usage_created_at',
      },
      {
        fields: ['endpoint'],
        name: 'idx_cf_ai_usage_endpoint',
      },
    ],
  },
);
