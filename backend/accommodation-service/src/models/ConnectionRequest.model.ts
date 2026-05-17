import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// Connection Request Model
// LinkedIn-style connection flow
// ============================================

export interface ConnectionRequestAttributes {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn';
  message?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface ConnectionRequestCreationAttributes extends Optional<ConnectionRequestAttributes, 'id' | 'status' | 'message'> {}

class ConnectionRequest extends Model<ConnectionRequestAttributes, ConnectionRequestCreationAttributes>
  implements ConnectionRequestAttributes {
  public id!: string;
  public sender_id!: string;
  public receiver_id!: string;
  public status!: 'pending' | 'accepted' | 'declined' | 'withdrawn';
  public message?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

ConnectionRequest.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true,
    },
    sender_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    receiver_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'accepted', 'declined', 'withdrawn'),
      allowNull: false,
      defaultValue: 'pending',
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'connection_requests',
    timestamps: true,
    underscored: true,
    indexes: [
      { unique: true, fields: ['sender_id', 'receiver_id'] },
      { fields: ['sender_id'] },
      { fields: ['receiver_id'] },
      { fields: ['status'] },
    ],
  }
);

export default ConnectionRequest;
