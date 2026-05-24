import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface ExamAttemptAttributes {
  id: string;
  userId: string;
  paperId: string;
  language: 'en' | 'hi';
  startedAt: Date;
  submittedAt?: Date;
  totalTimeSeconds?: number;
  answers: Record<string, string | null>; // { questionId: 'A' | 'B' | 'C' | 'D' | null }
  score?: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  unattemptedCount: number;
  sectionScores?: Record<string, any>;
  isCompleted: boolean;
  createdAt?: Date;
}

interface ExamAttemptCreationAttributes
  extends Optional<
    ExamAttemptAttributes,
    | 'id'
    | 'language'
    | 'submittedAt'
    | 'totalTimeSeconds'
    | 'score'
    | 'correctCount'
    | 'wrongCount'
    | 'unattemptedCount'
    | 'sectionScores'
    | 'isCompleted'
    | 'createdAt'
  > {}

export class ExamAttempt
  extends Model<ExamAttemptAttributes, ExamAttemptCreationAttributes>
  implements ExamAttemptAttributes
{
  public id!: string;
  public userId!: string;
  public paperId!: string;
  public language!: 'en' | 'hi';
  public startedAt!: Date;
  public submittedAt?: Date;
  public totalTimeSeconds?: number;
  public answers!: Record<string, string | null>;
  public score?: number;
  public totalMarks!: number;
  public correctCount!: number;
  public wrongCount!: number;
  public unattemptedCount!: number;
  public sectionScores?: Record<string, any>;
  public isCompleted!: boolean;
  public readonly createdAt!: Date;
}

ExamAttempt.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    paperId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'papers',
        key: 'id',
      },
    },
    language: {
      type: DataTypes.ENUM('en', 'hi'),
      allowNull: false,
      defaultValue: 'en',
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    totalTimeSeconds: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    answers: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    score: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    totalMarks: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    correctCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    wrongCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    unattemptedCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    sectionScores: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    isCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'exam_attempts',
    timestamps: true,
    updatedAt: false, // only createdAt
    indexes: [
      { fields: ['userId'] },
      { fields: ['paperId'] },
      { fields: ['userId', 'paperId'] },
      { fields: ['isCompleted'] },
    ],
  }
);

export default ExamAttempt;
