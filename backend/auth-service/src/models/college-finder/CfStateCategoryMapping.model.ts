import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfStateCategoryMappingAttributes {
  id: string;
  state: string;
  counsellingBody: string;
  stateCategoryCode: string;
  canonicalCategory: string;
  genderPool: string;
  quotaScope: string;
  subReservation?: string | null;
  description?: string | null;
  citationRuleRef?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfStateCategoryMappingCreationAttributes = Optional<
  CfStateCategoryMappingAttributes,
  'id' | 'genderPool' | 'quotaScope' | 'subReservation' | 'description' | 'citationRuleRef' | 'createdAt' | 'updatedAt'
>;

export class CfStateCategoryMapping
  extends Model<CfStateCategoryMappingAttributes, CfStateCategoryMappingCreationAttributes>
  implements CfStateCategoryMappingAttributes
{
  declare id: string;
  declare state: string;
  declare counsellingBody: string;
  declare stateCategoryCode: string;
  declare canonicalCategory: string;
  declare genderPool: string;
  declare quotaScope: string;
  declare subReservation: string | null;
  declare description: string | null;
  declare citationRuleRef: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfStateCategoryMapping.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    state: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    counsellingBody: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'counselling_body',
    },
    stateCategoryCode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'state_category_code',
    },
    canonicalCategory: {
      type: DataTypes.STRING(30),
      allowNull: false,
      field: 'canonical_category',
    },
    genderPool: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'Gender-Neutral',
      field: 'gender_pool',
    },
    quotaScope: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'State Level',
      field: 'quota_scope',
    },
    subReservation: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'sub_reservation',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    citationRuleRef: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'citation_rule_ref',
    },
  },
  {
    sequelize,
    tableName: 'cf_state_category_mappings',
    timestamps: true,
    underscored: true,
  }
);
