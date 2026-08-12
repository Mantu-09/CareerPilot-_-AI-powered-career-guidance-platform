import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// UserDevice Model
// Stores FCM/Web Push device tokens per user.
// Used to send push notifications when the user
// is offline (not connected via Socket.io).
// ============================================

export interface UserDeviceAttributes {
  id: string;
  user_id: string;
  fcm_token: string;           // Firebase Cloud Messaging token
  device_type: 'web' | 'android' | 'ios';
  device_name?: string;        // e.g. "Chrome on Android", "iPhone 15"
  is_active: boolean;
  last_used_at?: Date;
  created_at?: Date;
}

interface UserDeviceCreationAttributes
  extends Optional<UserDeviceAttributes, 'id' | 'is_active' | 'device_name' | 'last_used_at'> {}

class UserDevice
  extends Model<UserDeviceAttributes, UserDeviceCreationAttributes>
  implements UserDeviceAttributes {
  public id!: string;
  public user_id!: string;
  public fcm_token!: string;
  public device_type!: 'web' | 'android' | 'ios';
  public device_name?: string;
  public is_active!: boolean;
  public last_used_at?: Date;
  public readonly created_at!: Date;
}

UserDevice.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    // FCM device token — unique per device, can change when app re-installs
    fcm_token: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true,    // one row per token (a token can only belong to one device)
    },
    device_type: {
      type: DataTypes.ENUM('web', 'android', 'ios'),
      allowNull: false,
      defaultValue: 'web',
    },
    device_name: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    last_used_at: {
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
    tableName: 'user_devices',
    timestamps: true,
    underscored: true,
    updatedAt: false,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['user_id', 'is_active'] },
      { fields: ['fcm_token'], unique: true },
    ],
  }
);

export default UserDevice;
