import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfChoiceListItemAttributes {
  id: string;
  choiceListId: string;
  position: number;
  collegeId: string;
  collegeName: string;
  instituteCode?: string | null;
  programName: string;
  programCode?: string | null;
  quota: string;
  seatType: string;
  genderPool: string;
  rankBasis?: string | null;
  admissionProbability: number;
  marginalProbability: number;
  probabilityBand: string;
  isPinned: boolean;
  userNotes?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfChoiceListItemCreationAttributes = Optional<
  CfChoiceListItemAttributes,
  | 'id'
  | 'instituteCode'
  | 'programCode'
  | 'rankBasis'
  | 'admissionProbability'
  | 'marginalProbability'
  | 'probabilityBand'
  | 'isPinned'
  | 'userNotes'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfChoiceListItem
  extends Model<CfChoiceListItemAttributes, CfChoiceListItemCreationAttributes>
  implements CfChoiceListItemAttributes
{
  declare id: string;
  declare choiceListId: string;
  declare position: number;
  declare collegeId: string;
  declare collegeName: string;
  declare instituteCode: string | null;
  declare programName: string;
  declare programCode: string | null;
  declare quota: string;
  declare seatType: string;
  declare genderPool: string;
  declare rankBasis: string | null;
  declare admissionProbability: number;
  declare marginalProbability: number;
  declare probabilityBand: string;
  declare isPinned: boolean;
  declare userNotes: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfChoiceListItem.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    choiceListId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'choice_list_id',
      references: { model: 'cf_choice_lists', key: 'id' },
      onDelete: 'CASCADE',
    },
    position: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    collegeName: {
      type: DataTypes.STRING(300),
      allowNull: false,
      field: 'college_name',
    },
    instituteCode: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'institute_code',
    },
    programName: {
      type: DataTypes.STRING(300),
      allowNull: false,
      field: 'program_name',
    },
    programCode: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'program_code',
    },
    quota: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    seatType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'seat_type',
    },
    genderPool: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'gender_pool',
    },
    rankBasis: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: 'rank_basis',
    },
    admissionProbability: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0.0,
      field: 'admission_probability',
    },
    marginalProbability: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0.0,
      field: 'marginal_probability',
    },
    probabilityBand: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'borderline',
      field: 'probability_band',
    },
    isPinned: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_pinned',
    },
    userNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'user_notes',
    },
  },
  {
    sequelize,
    tableName: 'cf_choice_list_items',
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['choice_list_id', 'position'],
        name: 'idx_cf_choice_list_items_pos',
      },
      {
        fields: ['choice_list_id', 'college_id'],
        name: 'idx_cf_choice_list_items_college',
      },
    ],
  },
);
