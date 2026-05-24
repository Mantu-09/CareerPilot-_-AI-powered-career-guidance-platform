import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DailyActivityLogAttributes {
  id: string;
  userId: string;
  activityDate: string;
  activityType: string;
  activityRefId?: string | null;
  metadata?: object | null;
  createdAt?: Date;
}

interface DailyActivityLogCreation
  extends Optional<DailyActivityLogAttributes, 'id' | 'activityRefId' | 'metadata'> {}

export class DailyActivityLog
  extends Model<DailyActivityLogAttributes, DailyActivityLogCreation>
  implements DailyActivityLogAttributes {
  public id!: string;
  public userId!: string;
  public activityDate!: string;
  public activityType!: string;
  public activityRefId!: string | null;
  public metadata!: object | null;
  public readonly createdAt!: Date;
}

DailyActivityLog.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
    activityDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'activity_date' },
    activityType: { type: DataTypes.STRING(50), allowNull: false, field: 'activity_type' },
    activityRefId: { type: DataTypes.UUID, allowNull: true, field: 'activity_ref_id' },
    metadata: { type: DataTypes.JSONB, allowNull: true },
  },
  {
    sequelize,
    tableName: 'daily_activity_logs',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'activity_date', 'activity_type', 'activity_ref_id'],
        name: 'daily_activity_logs_unique',
      },
    ],
  }
);

export default DailyActivityLog;
