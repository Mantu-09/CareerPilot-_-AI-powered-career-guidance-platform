import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfCounsellingAllotmentAttributes {
  id: string;
  userId: string;
  choiceListId?: string | null;
  round: number;
  allottedChoicePosition?: number | null;
  allottedCollegeId?: string | null;
  allottedProgramName?: string | null;
  allottedQuota?: string | null;
  allottedSeatType?: string | null;
  decisionOption: 'freeze' | 'float' | 'slide' | 'free_exit' | 'upgrade' | 'none';
  reportingStatus: 'pending' | 'reported' | 'withdrawn';
  feePaid: boolean;
  upgradeProbability?: number | null;
  adviceNotes?: Record<string, any> | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfCounsellingAllotmentCreationAttributes = Optional<
  CfCounsellingAllotmentAttributes,
  | 'id'
  | 'choiceListId'
  | 'allottedChoicePosition'
  | 'allottedCollegeId'
  | 'allottedProgramName'
  | 'allottedQuota'
  | 'allottedSeatType'
  | 'decisionOption'
  | 'reportingStatus'
  | 'feePaid'
  | 'upgradeProbability'
  | 'adviceNotes'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfCounsellingAllotment
  extends Model<CfCounsellingAllotmentAttributes, CfCounsellingAllotmentCreationAttributes>
  implements CfCounsellingAllotmentAttributes
{
  declare id: string;
  declare userId: string;
  declare choiceListId: string | null;
  declare round: number;
  declare allottedChoicePosition: number | null;
  declare allottedCollegeId: string | null;
  declare allottedProgramName: string | null;
  declare allottedQuota: string | null;
  declare allottedSeatType: string | null;
  declare decisionOption: 'freeze' | 'float' | 'slide' | 'free_exit' | 'upgrade' | 'none';
  declare reportingStatus: 'pending' | 'reported' | 'withdrawn';
  declare feePaid: boolean;
  declare upgradeProbability: number | null;
  declare adviceNotes: Record<string, any> | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCounsellingAllotment.init(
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
    choiceListId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'choice_list_id',
      references: { model: 'cf_choice_lists', key: 'id' },
      onDelete: 'CASCADE',
    },
    round: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    allottedChoicePosition: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'allotted_choice_position',
    },
    allottedCollegeId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'allotted_college_id',
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'SET NULL',
    },
    allottedProgramName: {
      type: DataTypes.STRING(300),
      allowNull: true,
      field: 'allotted_program_name',
    },
    allottedQuota: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'allotted_quota',
    },
    allottedSeatType: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'allotted_seat_type',
    },
    decisionOption: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'none',
      field: 'decision_option',
    },
    reportingStatus: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'pending',
      field: 'reporting_status',
    },
    feePaid: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'fee_paid',
    },
    upgradeProbability: {
      type: DataTypes.DOUBLE,
      allowNull: true,
      field: 'upgrade_probability',
    },
    adviceNotes: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'advice_notes',
    },
  },
  {
    sequelize,
    tableName: 'cf_counselling_allotments',
    underscored: true,
    indexes: [
      {
        fields: ['user_id', 'choice_list_id', 'round'],
        name: 'idx_cf_counselling_allotments_user_round',
      },
    ],
  },
);
