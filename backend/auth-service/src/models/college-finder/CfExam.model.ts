/**
 * College Finder — Exam Model (Phase 1)
 *
 * Registry of admission exams and counselling processes.
 * exam_code is the unique key (e.g. 'JEE_MAIN', 'NEET_UG', 'CAT').
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type CfRankKind = 'AIR' | 'CRL' | 'state_rank' | 'percentile' | 'score';
export const CF_RANK_KINDS: CfRankKind[] = ['AIR', 'CRL', 'state_rank', 'percentile', 'score'];

interface CfExamAttributes {
  id: string;
  examCode: string;         // e.g. 'JEE_MAIN', 'NEET_UG', 'CAT', 'MHT_CET'
  name: string;              // Full name
  conductingBody: string;    // e.g. 'NTA', 'MCC', 'JOSAA', 'WBJEEB'
  rankKind: CfRankKind;
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfExamCreationAttributes = Optional<CfExamAttributes, 'id' | 'active'>;

export class CfExam
  extends Model<CfExamAttributes, CfExamCreationAttributes>
  implements CfExamAttributes
{
  declare id: string;
  declare examCode: string;
  declare name: string;
  declare conductingBody: string;
  declare rankKind: CfRankKind;
  declare active: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfExam.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    examCode: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(200), allowNull: false },
    conductingBody: { type: DataTypes.STRING(100), allowNull: false },
    rankKind: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'AIR',
      validate: { isIn: [CF_RANK_KINDS] },
    },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    sequelize,
    tableName: 'cf_exams',
    indexes: [
      { unique: true, fields: ['exam_code'], name: 'idx_cf_exams_exam_code' },
      { fields: ['active'], name: 'idx_cf_exams_active' },
    ],
  },
);
