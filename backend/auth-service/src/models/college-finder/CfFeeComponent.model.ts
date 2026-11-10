/**
 * College Finder — Fee Components Model (Phase 1)
 *
 * Itemised fee schedule at component level (tuition, hostel, etc.)
 * per college, optionally per programme, per academic year, per quota.
 *
 * Differs from cf_fees (which is a rolled-up total) by recording
 * individual fee line items with provenance.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type CfFeeComponentType =
  | 'tuition'
  | 'admission_one_time'
  | 'hostel'
  | 'mess'
  | 'exam'
  | 'caution_deposit'
  | 'other';

export const CF_FEE_COMPONENT_TYPES: CfFeeComponentType[] = [
  'tuition', 'admission_one_time', 'hostel', 'mess', 'exam', 'caution_deposit', 'other',
];

export type CfFeeComponentPeriod = 'year' | 'semester' | 'one_time';
export const CF_FEE_COMPONENT_PERIODS: CfFeeComponentPeriod[] = ['year', 'semester', 'one_time'];

export type CfFeeComponentCategoryRule =
  | 'general'
  | 'sc_st'
  | 'ews'
  | 'tfws'
  | 'nri'
  | 'management_quota';

export const CF_FEE_COMPONENT_CATEGORY_RULES: CfFeeComponentCategoryRule[] = [
  'general', 'sc_st', 'ews', 'tfws', 'nri', 'management_quota',
];

interface CfFeeComponentAttributes {
  id: string;
  collegeId: string;
  programId: string | null;
  academicYear: string;
  component: CfFeeComponentType;
  amountInr: number;
  period: CfFeeComponentPeriod;
  categoryRule: CfFeeComponentCategoryRule;
  quota: string | null;         // e.g. 'AI', 'HS', 'OS', 'State'
  // Provenance (Task 1)
  sourceId: string | null;
  importRunId: string | null;
  retrievedAt: Date | null;
  docHash: string | null;
  sourceRef: string | null;
  method: string | null;
  confidence: number | null;
  verifiedStatus: string;
  validFrom: Date | null;
  validTo: Date | null;
  supersededBy: string | null;  // UUID of newer CfFeeComponent row
  createdAt?: Date;
  updatedAt?: Date;
}

type CfFeeComponentCreationAttributes = Optional<
  CfFeeComponentAttributes,
  | 'id'
  | 'programId'
  | 'quota'
  | 'sourceId'
  | 'importRunId'
  | 'retrievedAt'
  | 'docHash'
  | 'sourceRef'
  | 'method'
  | 'confidence'
  | 'verifiedStatus'
  | 'validFrom'
  | 'validTo'
  | 'supersededBy'
>;

export class CfFeeComponent
  extends Model<CfFeeComponentAttributes, CfFeeComponentCreationAttributes>
  implements CfFeeComponentAttributes
{
  declare id: string;
  declare collegeId: string;
  declare programId: string | null;
  declare academicYear: string;
  declare component: CfFeeComponentType;
  declare amountInr: number;
  declare period: CfFeeComponentPeriod;
  declare categoryRule: CfFeeComponentCategoryRule;
  declare quota: string | null;
  declare sourceId: string | null;
  declare importRunId: string | null;
  declare retrievedAt: Date | null;
  declare docHash: string | null;
  declare sourceRef: string | null;
  declare method: string | null;
  declare confidence: number | null;
  declare verifiedStatus: string;
  declare validFrom: Date | null;
  declare validTo: Date | null;
  declare supersededBy: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfFeeComponent.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    collegeId: {
      type: DataTypes.UUID, allowNull: false,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    programId: {
      type: DataTypes.UUID, allowNull: true,
      references: { model: 'cf_programs', key: 'id' },
      onDelete: 'SET NULL',
    },
    academicYear: { type: DataTypes.STRING(20), allowNull: false },
    component: {
      type: DataTypes.STRING(30), allowNull: false,
      validate: { isIn: [CF_FEE_COMPONENT_TYPES] },
    },
    amountInr: { type: DataTypes.BIGINT, allowNull: false },
    period: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'year',
      validate: { isIn: [CF_FEE_COMPONENT_PERIODS] },
    },
    categoryRule: {
      type: DataTypes.STRING(30), allowNull: false, defaultValue: 'general',
      validate: { isIn: [CF_FEE_COMPONENT_CATEGORY_RULES] },
    },
    quota: { type: DataTypes.STRING(50), allowNull: true },
    // Provenance
    sourceId: {
      type: DataTypes.UUID, allowNull: true,
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'SET NULL',
    },
    importRunId: {
      type: DataTypes.UUID, allowNull: true,
      references: { model: 'cf_import_runs', key: 'id' },
      onDelete: 'SET NULL',
    },
    retrievedAt: { type: DataTypes.DATE, allowNull: true },
    docHash: { type: DataTypes.STRING(64), allowNull: true },
    sourceRef: { type: DataTypes.TEXT, allowNull: true },
    method: { type: DataTypes.STRING(50), allowNull: true },
    confidence: { type: DataTypes.DECIMAL(4, 3), allowNull: true },
    verifiedStatus: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'unverified',
    },
    validFrom: { type: DataTypes.DATEONLY, allowNull: true },
    validTo: { type: DataTypes.DATEONLY, allowNull: true },
    supersededBy: { type: DataTypes.UUID, allowNull: true },
  },
  {
    sequelize,
    tableName: 'cf_fee_components',
    indexes: [
      {
        fields: ['college_id', 'academic_year', 'component'],
        name: 'idx_cf_fee_components_college_year',
      },
      { fields: ['program_id'], name: 'idx_cf_fee_components_program_id' },
    ],
  },
);
