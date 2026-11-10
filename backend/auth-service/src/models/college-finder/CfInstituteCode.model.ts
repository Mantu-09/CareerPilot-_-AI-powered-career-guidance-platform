/**
 * College Finder — Institute Codes Model (Phase 1)
 *
 * Maps each college to external system identifiers across
 * JoSAA, MCC, AICTE, NAAC, NIRF, AISHE, NMC, UGC schemes.
 *
 * Unique constraint: (scheme, code) — one code per scheme.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type CfInstituteCodeScheme =
  | 'JOSAA'
  | 'MCC'
  | 'AICTE'
  | 'NAAC'
  | 'NIRF'
  | 'AISHE'
  | 'NMC'
  | 'UGC';

export const CF_INSTITUTE_CODE_SCHEMES: CfInstituteCodeScheme[] = [
  'JOSAA', 'MCC', 'AICTE', 'NAAC', 'NIRF', 'AISHE', 'NMC', 'UGC',
];

interface CfInstituteCodeAttributes {
  id: string;
  collegeId: string;
  scheme: CfInstituteCodeScheme;
  code: string;
  nameInSource: string | null;
  matchMethod: string | null;        // e.g. 'exact_aishe', 'fuzzy_name', 'manual'
  matchConfidence: number | null;    // 0.0–1.0
  reviewedBy: string | null;         // admin user UUID or email
  reviewedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfInstituteCodeCreationAttributes = Optional<
  CfInstituteCodeAttributes,
  'id' | 'nameInSource' | 'matchMethod' | 'matchConfidence' | 'reviewedBy' | 'reviewedAt'
>;

export class CfInstituteCode
  extends Model<CfInstituteCodeAttributes, CfInstituteCodeCreationAttributes>
  implements CfInstituteCodeAttributes
{
  declare id: string;
  declare collegeId: string;
  declare scheme: CfInstituteCodeScheme;
  declare code: string;
  declare nameInSource: string | null;
  declare matchMethod: string | null;
  declare matchConfidence: number | null;
  declare reviewedBy: string | null;
  declare reviewedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfInstituteCode.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    collegeId: {
      type: DataTypes.UUID, allowNull: false,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    scheme: {
      type: DataTypes.STRING(20), allowNull: false,
      validate: { isIn: [CF_INSTITUTE_CODE_SCHEMES] },
    },
    code: { type: DataTypes.STRING(100), allowNull: false },
    nameInSource: { type: DataTypes.STRING(500), allowNull: true },
    matchMethod: { type: DataTypes.STRING(50), allowNull: true },
    matchConfidence: { type: DataTypes.DECIMAL(4, 3), allowNull: true },
    reviewedBy: { type: DataTypes.STRING(255), allowNull: true },
    reviewedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    tableName: 'cf_institute_codes',
    indexes: [
      {
        unique: true,
        fields: ['scheme', 'code'],
        name: 'idx_cf_institute_codes_scheme_code',
      },
      {
        fields: ['college_id'],
        name: 'idx_cf_institute_codes_college_id',
      },
    ],
  },
);
