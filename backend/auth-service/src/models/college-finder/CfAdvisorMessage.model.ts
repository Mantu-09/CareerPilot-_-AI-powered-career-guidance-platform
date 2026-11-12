/**
 * College Finder — Advisor Message Model (Prompt 9)
 *
 * Persists messages within an advisor conversation.
 * Stores text, tool names (NO raw tool payloads containing personal data),
 * and structured cards/sources for rich UI rendering on historical reloads.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfAdvisorMessageAttributes {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  toolNames?: string[] | null;
  collegeCards?: any | null;
  comparisonData?: any | null;
  sources?: any | null;
  followUpSuggestions?: string[] | null;
  tokensUsed?: number | null;
  structuredClaims?: any[] | null;
  groundedFacts?: any[] | null;
  language?: string | null;
  agentVersion?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfAdvisorMessageCreationAttributes = Optional<
  CfAdvisorMessageAttributes,
  | 'id'
  | 'toolNames'
  | 'collegeCards'
  | 'comparisonData'
  | 'sources'
  | 'followUpSuggestions'
  | 'tokensUsed'
  | 'structuredClaims'
  | 'groundedFacts'
  | 'language'
  | 'agentVersion'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfAdvisorMessage
  extends Model<CfAdvisorMessageAttributes, CfAdvisorMessageCreationAttributes>
  implements CfAdvisorMessageAttributes
{
  declare id: string;
  declare conversationId: string;
  declare role: 'user' | 'assistant' | 'system';
  declare content: string;
  declare toolNames: string[] | null;
  declare collegeCards: any | null;
  declare comparisonData: any | null;
  declare sources: any | null;
  declare followUpSuggestions: string[] | null;
  declare tokensUsed: number | null;
  declare structuredClaims: any[] | null;
  declare groundedFacts: any[] | null;
  declare language: string | null;
  declare agentVersion: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfAdvisorMessage.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    conversationId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'cf_advisor_conversations', key: 'id' },
      onDelete: 'CASCADE',
    },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        isIn: [['user', 'assistant', 'system']],
      },
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    toolNames: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: [],
    },
    collegeCards: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    comparisonData: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    sources: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    followUpSuggestions: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: [],
    },
    tokensUsed: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    structuredClaims: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      field: 'structured_claims',
    },
    groundedFacts: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      field: 'grounded_facts',
    },
    language: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: 'en',
    },
    agentVersion: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: 'v2',
      field: 'agent_version',
    },
  },
  {
    sequelize,
    tableName: 'cf_advisor_messages',
    timestamps: true,
  },
);
