import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface SubjectPerformanceAttributes {
  id: string;
  userId: string;
  subject: string;
  totalAttempts: number;
  totalCorrect: number;
  totalWrong: number;
  totalUnattempted: number;
  averageScore: number;
  bestScore: number;
  lastAttemptedAt?: Date | null;
  updatedAt?: Date;
}

interface SubjectPerformanceCreation
  extends Optional<SubjectPerformanceAttributes, 'id' | 'totalAttempts' | 'totalCorrect' | 'totalWrong' | 'totalUnattempted' | 'averageScore' | 'bestScore' | 'lastAttemptedAt'> {}

export class SubjectPerformance
  extends Model<SubjectPerformanceAttributes, SubjectPerformanceCreation>
  implements SubjectPerformanceAttributes {
  public id!: string;
  public userId!: string;
  public subject!: string;
  public totalAttempts!: number;
  public totalCorrect!: number;
  public totalWrong!: number;
  public totalUnattempted!: number;
  public averageScore!: number;
  public bestScore!: number;
  public lastAttemptedAt!: Date | null;
  public readonly updatedAt!: Date;
}

SubjectPerformance.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
    subject: { type: DataTypes.STRING(100), allowNull: false },
    totalAttempts: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_attempts' },
    totalCorrect: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_correct' },
    totalWrong: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_wrong' },
    totalUnattempted: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_unattempted' },
    averageScore: { type: DataTypes.FLOAT, defaultValue: 0, field: 'average_score' },
    bestScore: { type: DataTypes.FLOAT, defaultValue: 0, field: 'best_score' },
    lastAttemptedAt: { type: DataTypes.DATE, allowNull: true, field: 'last_attempted_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' },
  },
  {
    sequelize,
    tableName: 'subject_performance',
    timestamps: true,
    createdAt: false,
    underscored: true,
    indexes: [{ unique: true, fields: ['user_id', 'subject'], name: 'subject_performance_unique' }],
  }
);

export default SubjectPerformance;
