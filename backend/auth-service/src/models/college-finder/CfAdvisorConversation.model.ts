/**
 * College Finder — Advisor Conversation Model (Prompt 9)
 *
 * Persists student advisor chat sessions for the tool-using streaming advisor.
 * Supports DPDP right to erasure (delete one / delete all).
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfAdvisorConversationAttributes {
  id: string;
  userId: string;
  title: string;
  collegeSlug?: string | null;
  messageCount: number;
  lastMessageAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfAdvisorConversationCreationAttributes = Optional<
  CfAdvisorConversationAttributes,
  'id' | 'collegeSlug' | 'messageCount' | 'lastMessageAt' | 'createdAt' | 'updatedAt'
>;

export class CfAdvisorConversation
  extends Model<CfAdvisorConversationAttributes, CfAdvisorConversationCreationAttributes>
  implements CfAdvisorConversationAttributes
{
  declare id: string;
  declare userId: string;
  declare title: string;
  declare collegeSlug: string | null;
  declare messageCount: number;
  declare lastMessageAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfAdvisorConversation.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: 'College Advisor Chat',
    },
    collegeSlug: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    messageCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    lastMessageAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'cf_advisor_conversations',
    timestamps: true,
  },
);
