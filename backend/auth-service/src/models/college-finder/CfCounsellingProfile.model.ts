import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface PreferenceWeights {
  branch: number;
  prestige: number;
  location: number;
  fees: number;
  placement: number;
}

export interface DpdpConsent {
  consented: boolean;
  consentedAt: string;
  purpose: string;
  version?: string;
}

export interface CfCounsellingProfileAttributes {
  id: string;
  userId: string;
  counsellingAuthority: 'JoSAA' | 'MCC' | 'STATE' | string;
  examCode: string;
  category: string;
  gender: string;
  homeState: string;
  isPwD: boolean;
  rank: number;
  categoryRank?: number | null;
  preferenceWeights: PreferenceWeights;
  branchWeights: Record<string, number>;
  excludedStates: string[];
  excludedBranches: string[];
  minBudgetInr?: number | null;
  maxBudgetInr?: number | null;
  dpdpConsent: DpdpConsent;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfCounsellingProfileCreationAttributes = Optional<
  CfCounsellingProfileAttributes,
  | 'id'
  | 'isPwD'
  | 'categoryRank'
  | 'preferenceWeights'
  | 'branchWeights'
  | 'excludedStates'
  | 'excludedBranches'
  | 'minBudgetInr'
  | 'maxBudgetInr'
  | 'dpdpConsent'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfCounsellingProfile
  extends Model<CfCounsellingProfileAttributes, CfCounsellingProfileCreationAttributes>
  implements CfCounsellingProfileAttributes
{
  declare id: string;
  declare userId: string;
  declare counsellingAuthority: 'JoSAA' | 'MCC' | 'STATE' | string;
  declare examCode: string;
  declare category: string;
  declare gender: string;
  declare homeState: string;
  declare isPwD: boolean;
  declare rank: number;
  declare categoryRank: number | null;
  declare preferenceWeights: PreferenceWeights;
  declare branchWeights: Record<string, number>;
  declare excludedStates: string[];
  declare excludedBranches: string[];
  declare minBudgetInr: number | null;
  declare maxBudgetInr: number | null;
  declare dpdpConsent: DpdpConsent;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCounsellingProfile.init(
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
    category: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    gender: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    homeState: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'home_state',
    },
    isPwD: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_pwd',
    },
    rank: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    categoryRank: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'category_rank',
    },
    preferenceWeights: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: 'preference_weights',
      defaultValue: { branch: 0.35, prestige: 0.25, location: 0.15, fees: 0.1, placement: 0.15 },
    },
    branchWeights: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: 'branch_weights',
      defaultValue: {},
    },
    excludedStates: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: 'excluded_states',
      defaultValue: [],
    },
    excludedBranches: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: 'excluded_branches',
      defaultValue: [],
    },
    minBudgetInr: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'min_budget_inr',
    },
    maxBudgetInr: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'max_budget_inr',
    },
    dpdpConsent: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: 'dpdp_consent',
      defaultValue: { consented: true, purpose: 'counselling_guidance' },
    },
  },
  {
    sequelize,
    tableName: 'cf_counselling_profiles',
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'counselling_authority', 'exam_code'],
        name: 'idx_cf_counselling_profiles_user_auth_exam',
      },
    ],
  },
);
