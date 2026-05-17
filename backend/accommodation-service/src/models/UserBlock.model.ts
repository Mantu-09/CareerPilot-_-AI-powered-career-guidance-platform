import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// User Block Model — Safety System
// ============================================

export interface UserBlockAttributes {
  id: string;
  blocker_id: string;
  blocked_id: string;
  created_at?: Date;
}

interface UserBlockCreationAttributes extends Optional<UserBlockAttributes, 'id'> {}

class UserBlock extends Model<UserBlockAttributes, UserBlockCreationAttributes>
  implements UserBlockAttributes {
  public id!: string;
  public blocker_id!: string;
  public blocked_id!: string;
  public readonly created_at!: Date;
}

UserBlock.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true,
    },
    blocker_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    blocked_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'user_blocks',
    timestamps: true,
    underscored: true,
    updatedAt: false,
    indexes: [
      { unique: true, fields: ['blocker_id', 'blocked_id'] },
      { fields: ['blocker_id'] },
      { fields: ['blocked_id'] },
    ],
  }
);

export default UserBlock;
