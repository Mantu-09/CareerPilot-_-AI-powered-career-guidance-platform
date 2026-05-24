import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface StudyStreakAttributes {
  id: string;
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  totalActiveDays: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface StudyStreakCreationAttributes
  extends Optional<StudyStreakAttributes, 'id' | 'currentStreak' | 'longestStreak' | 'lastActiveDate' | 'totalActiveDays'> {}

export class StudyStreak
  extends Model<StudyStreakAttributes, StudyStreakCreationAttributes>
  implements StudyStreakAttributes {
  public id!: string;
  public userId!: string;
  public currentStreak!: number;
  public longestStreak!: number;
  public lastActiveDate!: string | null;
  public totalActiveDays!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

StudyStreak.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false, unique: true, field: 'user_id' },
    currentStreak: { type: DataTypes.INTEGER, defaultValue: 0, field: 'current_streak' },
    longestStreak: { type: DataTypes.INTEGER, defaultValue: 0, field: 'longest_streak' },
    lastActiveDate: { type: DataTypes.DATEONLY, allowNull: true, field: 'last_active_date' },
    totalActiveDays: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_active_days' },
  },
  {
    sequelize,
    tableName: 'study_streaks',
    timestamps: true,
    underscored: true,
  }
);

export default StudyStreak;
