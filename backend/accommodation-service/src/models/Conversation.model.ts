import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// Conversation Model — Chat System
// ============================================

export interface ConversationAttributes {
  id: string;
  user1_id: string;
  user2_id: string;
  last_message_at?: Date;
  created_at?: Date;
}

interface ConversationCreationAttributes extends Optional<ConversationAttributes, 'id' | 'last_message_at'> {}

class Conversation extends Model<ConversationAttributes, ConversationCreationAttributes>
  implements ConversationAttributes {
  public id!: string;
  public user1_id!: string;
  public user2_id!: string;
  public last_message_at?: Date;
  public readonly created_at!: Date;
}

Conversation.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true,
    },
    user1_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    user2_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    last_message_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'conversations',
    timestamps: true,
    underscored: true,
    updatedAt: false,
    indexes: [
      { unique: true, fields: ['user1_id', 'user2_id'] },
      { fields: ['user1_id'] },
      { fields: ['user2_id'] },
    ],
  }
);

export default Conversation;
