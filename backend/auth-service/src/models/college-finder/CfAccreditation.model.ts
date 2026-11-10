/**
 * College Finder — Accreditation Model (Phase 1)
 *
 * Records accreditation status from NAAC, NBA, NMC, DCI, BCI, PCI, COA, INC.
 * Supports both NAAC legacy grades and the new NAAC Binary + MBGL framework.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type CfAccreditationBody =
  | 'NAAC'
  | 'NBA'
  | 'NMC'
  | 'DCI'
  | 'BCI'
  | 'PCI'
  | 'COA'
  | 'INC';

export const CF_ACCREDITATION_BODIES: CfAccreditationBody[] = [
  'NAAC', 'NBA', 'NMC', 'DCI', 'BCI', 'PCI', 'COA', 'INC',
];

export type CfAccreditationFramework =
  | 'naac_legacy'   // Pre-2024: A++, A+, A, B++, B+, B, C, D
  | 'naac_binary'   // 2024+: Accredited / Not Accredited
  | 'naac_mbgl'     // 2024+: Maturity-Based Graded Levels (Level 1–5)
  | 'nba'           // NBA programme-level accreditation
  | 'statutory';   // Statutory councils (NMC, DCI, BCI, PCI, COA, INC)

export const CF_ACCREDITATION_FRAMEWORKS: CfAccreditationFramework[] = [
  'naac_legacy', 'naac_binary', 'naac_mbgl', 'nba', 'statutory',
];

export type CfAccreditationStatus = 'accredited' | 'not_accredited' | 'awaiting';
export const CF_ACCREDITATION_STATUSES: CfAccreditationStatus[] = [
  'accredited', 'not_accredited', 'awaiting',
];

interface CfAccreditationAttributes {
  id: string;
  collegeId: string;
  programId: string | null;      // NULL = institution-level; set for NBA
  body: CfAccreditationBody;
  framework: CfAccreditationFramework;
  grade: string | null;          // e.g. 'A++', 'A+', 'B', or NULL for binary/mbgl
  cgpa: number | null;           // NAAC CGPA score
  status: CfAccreditationStatus;
  mbglLevel: number | null;      // 1–4 for naac_mbgl framework
  cycle: number | null;          // Accreditation cycle number
  validFrom: Date | null;
  validTo: Date | null;
  // Provenance (Task 1)
  sourceId: string | null;
  importRunId: string | null;
  retrievedAt: Date | null;
  docHash: string | null;
  sourceRef: string | null;
  method: string | null;
  confidence: number | null;
  verifiedStatus: string;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfAccreditationCreationAttributes = Optional<
  CfAccreditationAttributes,
  | 'id'
  | 'programId'
  | 'grade'
  | 'cgpa'
  | 'mbglLevel'
  | 'cycle'
  | 'validFrom'
  | 'validTo'
  | 'sourceId'
  | 'importRunId'
  | 'retrievedAt'
  | 'docHash'
  | 'sourceRef'
  | 'method'
  | 'confidence'
  | 'verifiedStatus'
>;

export class CfAccreditation
  extends Model<CfAccreditationAttributes, CfAccreditationCreationAttributes>
  implements CfAccreditationAttributes
{
  declare id: string;
  declare collegeId: string;
  declare programId: string | null;
  declare body: CfAccreditationBody;
  declare framework: CfAccreditationFramework;
  declare grade: string | null;
  declare cgpa: number | null;
  declare status: CfAccreditationStatus;
  declare mbglLevel: number | null;
  declare cycle: number | null;
  declare validFrom: Date | null;
  declare validTo: Date | null;
  declare sourceId: string | null;
  declare importRunId: string | null;
  declare retrievedAt: Date | null;
  declare docHash: string | null;
  declare sourceRef: string | null;
  declare method: string | null;
  declare confidence: number | null;
  declare verifiedStatus: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfAccreditation.init(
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
    body: {
      type: DataTypes.STRING(10), allowNull: false,
      validate: { isIn: [CF_ACCREDITATION_BODIES] },
    },
    framework: {
      type: DataTypes.STRING(20), allowNull: false,
      validate: { isIn: [CF_ACCREDITATION_FRAMEWORKS] },
    },
    grade: { type: DataTypes.STRING(10), allowNull: true },
    cgpa: { type: DataTypes.DECIMAL(4, 2), allowNull: true },
    status: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'awaiting',
      validate: { isIn: [CF_ACCREDITATION_STATUSES] },
    },
    mbglLevel: { type: DataTypes.INTEGER, allowNull: true },
    cycle: { type: DataTypes.INTEGER, allowNull: true },
    validFrom: { type: DataTypes.DATEONLY, allowNull: true },
    validTo: { type: DataTypes.DATEONLY, allowNull: true },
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
  },
  {
    sequelize,
    tableName: 'cf_accreditations',
    indexes: [
      {
        fields: ['college_id', 'body', 'framework'],
        name: 'idx_cf_accreditations_college_body',
      },
      { fields: ['body', 'status'], name: 'idx_cf_accreditations_body_status' },
      { fields: ['valid_to'], name: 'idx_cf_accreditations_valid_to' },
    ],
  },
);
