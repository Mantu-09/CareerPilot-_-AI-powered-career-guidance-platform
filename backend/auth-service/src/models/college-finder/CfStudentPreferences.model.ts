import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface PriorityWeightsData {
  placements: number;
  ranking: number;
  affordability: number;
  location: number;
  brand: number;
}

export interface CfStudentPreferencesAttributes {
  id: string;
  userId: string;
  stream: string | null;
  course: string | null;
  entranceExam: string | null;
  examScore: number | null;
  examPercentile: number | null;
  examRank: number | null;
  category: string;
  homeState: string | null;
  preferredStates: string[] | null;
  maxBudgetInr: number | null;
  hostelNeeded: boolean;
  priorityWeights: PriorityWeightsData | null;
  careerGoals: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfStudentPreferencesCreationAttributes = Optional<
  CfStudentPreferencesAttributes,
  'id' | 'stream' | 'course' | 'entranceExam' | 'examScore' | 'examPercentile' | 'examRank' | 'homeState' | 'preferredStates' | 'maxBudgetInr' | 'hostelNeeded' | 'priorityWeights' | 'careerGoals' | 'createdAt' | 'updatedAt'
>;

export class CfStudentPreferences
  extends Model<CfStudentPreferencesAttributes, CfStudentPreferencesCreationAttributes>
  implements CfStudentPreferencesAttributes
{
  declare id: string;
  declare userId: string;
  declare stream: string | null;
  declare course: string | null;
  declare entranceExam: string | null;
  declare examScore: number | null;
  declare examPercentile: number | null;
  declare examRank: number | null;
  declare category: string;
  declare homeState: string | null;
  declare preferredStates: string[] | null;
  declare maxBudgetInr: number | null;
  declare hostelNeeded: boolean;
  declare priorityWeights: PriorityWeightsData | null;
  declare careerGoals: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfStudentPreferences.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },
    stream: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    course: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    entranceExam: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    examScore: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    examPercentile: {
      type: DataTypes.DECIMAL(6, 3),
      allowNull: true,
    },
    examRank: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    category: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'general',
    },
    homeState: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    preferredStates: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
    },
    maxBudgetInr: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    hostelNeeded: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    priorityWeights: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    careerGoals: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'cf_student_preferences',
    indexes: [
      {
        unique: true,
        fields: ['user_id'],
        name: 'idx_cf_student_preferences_user_id',
      },
    ],
  },
);
