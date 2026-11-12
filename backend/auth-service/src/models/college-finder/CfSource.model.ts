import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

// ━━━━ Authority-role enum ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Key sources by role so a regulator rename (e.g. the Viksit Bharat Shiksha
// Adhishthan Bill 2025 replacing UGC, AICTE, and NCTE) only requires a data
// UPDATE on authority_name, not a schema or importer change.
export type CfAuthorityRole =
  | 'technical_approval'
  | 'medical_counselling'
  | 'joint_seat_allocation'
  | 'accreditation'
  | 'ranking'
  | 'open_data'
  | 'counselling_state'
  | 'counselling_national'
  | 'legal_admission'
  | 'central_admission'
  | 'fee_regulation'
  | 'fake_university_list'
  | 'survey';

export type CfLicense = 'GODL-India' | 'site_terms' | 'unknown';
export type CfRobotsAllowed = 'true' | 'false' | 'unknown';
export type CfFetchMethod = 'official_table' | 'csv' | 'pdf' | 'html' | 'api' | 'manual_upload';

interface CfSourceAttributes {
  id: string;
  sourceName: string;
  sourceUrl: string | null;
  documentType: string | null;
  academicYear: string | null;
  retrievedAt: Date | null;
  licenseNote: string | null;
  fileChecksum: string | null;
  // ── Phase 0 Task C additions (all nullable — additive only) ──────────────
  authorityRole: CfAuthorityRole | null;
  authorityName: string | null;
  baseUrl: string | null;
  license: CfLicense | null;
  termsCheckedAt: Date | null;
  robotsAllowed: CfRobotsAllowed | null;
  fetchMethod: CfFetchMethod | null;
  refreshCadence: string | null;
  notes: string | null;
  // ─────────────────────────────────────────────────────────────────────────
  createdAt?: Date;
  updatedAt?: Date;
}

type CfSourceCreationAttributes = Optional<
  CfSourceAttributes,
  | 'id'
  | 'sourceUrl'
  | 'documentType'
  | 'academicYear'
  | 'retrievedAt'
  | 'licenseNote'
  | 'fileChecksum'
  | 'authorityRole'
  | 'authorityName'
  | 'baseUrl'
  | 'license'
  | 'termsCheckedAt'
  | 'robotsAllowed'
  | 'fetchMethod'
  | 'refreshCadence'
  | 'notes'
>;

export class CfSource
  extends Model<CfSourceAttributes, CfSourceCreationAttributes>
  implements CfSourceAttributes
{
  declare id: string;
  declare sourceName: string;
  declare sourceUrl: string | null;
  declare documentType: string | null;
  declare academicYear: string | null;
  declare retrievedAt: Date | null;
  declare licenseNote: string | null;
  declare fileChecksum: string | null;
  declare authorityRole: CfAuthorityRole | null;
  declare authorityName: string | null;
  declare baseUrl: string | null;
  declare license: CfLicense | null;
  declare termsCheckedAt: Date | null;
  declare robotsAllowed: CfRobotsAllowed | null;
  declare fetchMethod: CfFetchMethod | null;
  declare refreshCadence: string | null;
  declare notes: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfSource.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sourceName:    { type: DataTypes.STRING(255), allowNull: false },
    sourceUrl:     { type: DataTypes.TEXT,        allowNull: true },
    documentType:  { type: DataTypes.STRING(100), allowNull: true },
    academicYear:  { type: DataTypes.STRING(20),  allowNull: true },
    retrievedAt:   { type: DataTypes.DATE,        allowNull: true },
    licenseNote:   { type: DataTypes.TEXT,        allowNull: true },
    fileChecksum:  { type: DataTypes.STRING(128), allowNull: true },
    // ── Phase 0 Task C additions ──────────────────────────────────────────
    authorityRole: {
      type: DataTypes.ENUM(
        'technical_approval', 'medical_counselling', 'joint_seat_allocation',
        'accreditation', 'ranking', 'open_data', 'counselling_state',
        'counselling_national', 'legal_admission', 'central_admission',
        'fee_regulation', 'fake_university_list', 'survey',
      ),
      allowNull: true,
    },
    authorityName:  { type: DataTypes.TEXT,        allowNull: true },
    baseUrl:        { type: DataTypes.TEXT,        allowNull: true },
    license: {
      type: DataTypes.ENUM('GODL-India', 'site_terms', 'unknown'),
      allowNull: true,
      defaultValue: 'unknown',
    },
    termsCheckedAt: { type: DataTypes.DATE,        allowNull: true },
    robotsAllowed: {
      type: DataTypes.ENUM('true', 'false', 'unknown'),
      allowNull: true,
      defaultValue: 'unknown',
    },
    fetchMethod: {
      type: DataTypes.ENUM('official_table', 'csv', 'pdf', 'html', 'api', 'manual_upload'),
      allowNull: true,
    },
    refreshCadence: { type: DataTypes.STRING(50),  allowNull: true },
    notes:          { type: DataTypes.TEXT,        allowNull: true },
    // ─────────────────────────────────────────────────────────────────────
  },
  { sequelize, tableName: 'cf_sources' },
);
