import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// User Report Model — Safety System
// ============================================

export interface UserReportAttributes {
  id: string;
  reporter_id: string;
  reported_id: string;
  reason: string;
  details?: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  created_at?: Date;
}

interface UserReportCreationAttributes extends Optional<UserReportAttributes, 'id' | 'details' | 'status'> {}

class UserReport extends Model<UserReportAttributes, UserReportCreationAttributes>
  implements UserReportAttributes {
  public id!: string;
  public reporter_id!: string;
  public reported_id!: string;
  public reason!: string;
  public details?: string;
  public status!: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  public readonly created_at!: Date;
}

UserReport.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true,
    },
    reporter_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    reported_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    details: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'reviewed', 'resolved', 'dismissed'),
      defaultValue: 'pending',
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'user_reports',
    timestamps: true,
    underscored: true,
    updatedAt: false,
    indexes: [
      { fields: ['reporter_id'] },
      { fields: ['reported_id'] },
    ],
  }
);

export default UserReport;
