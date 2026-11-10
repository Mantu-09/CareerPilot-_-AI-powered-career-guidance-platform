import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface SimulationSummary {
  totalRuns: number;
  anySeatProbability: number;
  top3Probability: number;
  top5Probability: number;
  top10Probability: number;
  expectedChoiceRank: number;
  histogram: Array<{ bucket: string; probability: number }>;
  simulatedAt: string;
}

export interface CfChoiceListAttributes {
  id: string;
  userId: string;
  counsellingProfileId?: string | null;
  title: string;
  counsellingAuthority: 'JoSAA' | 'MCC' | string;
  examCode: string;
  year: number;
  totalChoices: number;
  simulationSummary?: SimulationSummary | null;
  status: 'draft' | 'locked' | 'submitted';
  version: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfChoiceListCreationAttributes = Optional<
  CfChoiceListAttributes,
  | 'id'
  | 'counsellingProfileId'
  | 'title'
  | 'year'
  | 'totalChoices'
  | 'simulationSummary'
  | 'status'
  | 'version'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfChoiceList
  extends Model<CfChoiceListAttributes, CfChoiceListCreationAttributes>
  implements CfChoiceListAttributes
{
  declare id: string;
  declare userId: string;
  declare counsellingProfileId: string | null;
  declare title: string;
  declare counsellingAuthority: 'JoSAA' | 'MCC' | string;
  declare examCode: string;
  declare year: number;
  declare totalChoices: number;
  declare simulationSummary: SimulationSummary | null;
  declare status: 'draft' | 'locked' | 'submitted';
  declare version: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfChoiceList.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    counsellingProfileId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'counselling_profile_id',
      references: { model: 'cf_counselling_profiles', key: 'id' },
      onDelete: 'SET NULL',
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      defaultValue: 'My Choice List',
    },
    counsellingAuthority: {
      type: DataTypes.STRING(30),
      allowNull: false,
      field: 'counselling_authority',
    },
    examCode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'exam_code',
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 2026,
    },
    totalChoices: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_choices',
    },
    simulationSummary: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'simulation_summary',
    },
    status: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'draft',
    },
    version: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
  },
  {
    sequelize,
    tableName: 'cf_choice_lists',
    underscored: true,
    indexes: [
      {
        fields: ['user_id', 'counselling_authority', 'exam_code'],
        name: 'idx_cf_choice_lists_user',
      },
    ],
  },
);
