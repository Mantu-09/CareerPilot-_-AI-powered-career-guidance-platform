import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';

export class StudyGroup extends Model {
  public id!: string;
  public name!: string;
  public createdBy!: string;
  public paperId!: string;
  public inviteCode!: string;
  public language!: string;
  public scheduledAt!: Date | null;
  public durationMinutes!: number;
  public status!: string;
  public maxMembers!: number;
  public expiresAt!: Date | null;
  public readonly createdAt!: Date;
}

StudyGroup.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: true },
    createdBy: { type: DataTypes.UUID, allowNull: false, field: 'created_by' },
    paperId: { type: DataTypes.UUID, allowNull: false, field: 'paper_id' },
    inviteCode: { type: DataTypes.STRING(8), allowNull: false, unique: true, field: 'invite_code' },
    language: { type: DataTypes.STRING(2), defaultValue: 'en' },
    scheduledAt: { type: DataTypes.DATE, allowNull: true, field: 'scheduled_at' },
    durationMinutes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 60, field: 'duration_minutes' },
    status: { type: DataTypes.STRING(20), defaultValue: 'waiting' },
    maxMembers: { type: DataTypes.INTEGER, defaultValue: 10, field: 'max_members' },
    expiresAt: { type: DataTypes.DATE, allowNull: true, field: 'expires_at' },
  },
  {
    sequelize,
    tableName: 'study_groups',
    timestamps: true,
    underscored: true,
  }
);

export default StudyGroup;
