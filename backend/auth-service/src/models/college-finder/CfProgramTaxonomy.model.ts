/**
 * College Finder — Program Taxonomy Model (Phase 1)
 *
 * Canonical programme catalogue for normalising the many spellings and
 * short forms used by JoSAA, NIRF, AISHE, AICTE, MCC.
 * ~150 canonical Engineering, Medical, Management, Law, Science rows seeded
 * via scripts/college-finder/seedProgramTaxonomy.ts.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type CfProgramLevel = 'diploma' | 'UG' | 'PG' | 'doctoral';
export const CF_PROGRAM_LEVELS: CfProgramLevel[] = ['diploma', 'UG', 'PG', 'doctoral'];

interface CfProgramTaxonomyAttributes {
  id: string;
  level: CfProgramLevel;
  degree: string;              // e.g. 'B.Tech', 'M.B.B.S.', 'M.B.A.'
  discipline: string;          // e.g. 'Engineering', 'Medical', 'Management'
  branchCanonical: string;     // e.g. 'Computer Science and Engineering'
  aliases: string[];            // e.g. ['CSE', 'B.Tech CSE', 'B.E. Computer Science', ...]
  parentId: string | null;      // Self-referential for specialisations
  createdAt?: Date;
  updatedAt?: Date;
}

type CfProgramTaxonomyCreationAttributes = Optional<
  CfProgramTaxonomyAttributes,
  'id' | 'aliases' | 'parentId'
>;

export class CfProgramTaxonomy
  extends Model<CfProgramTaxonomyAttributes, CfProgramTaxonomyCreationAttributes>
  implements CfProgramTaxonomyAttributes
{
  declare id: string;
  declare level: CfProgramLevel;
  declare degree: string;
  declare discipline: string;
  declare branchCanonical: string;
  declare aliases: string[];
  declare parentId: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfProgramTaxonomy.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    level: {
      type: DataTypes.STRING(20), allowNull: false,
      validate: { isIn: [CF_PROGRAM_LEVELS] },
    },
    degree: { type: DataTypes.STRING(100), allowNull: false },
    discipline: { type: DataTypes.STRING(100), allowNull: false },
    branchCanonical: { type: DataTypes.STRING(300), allowNull: false },
    aliases: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [] },
    parentId: {
      type: DataTypes.UUID, allowNull: true,
      references: { model: 'cf_program_taxonomy', key: 'id' },
      onDelete: 'SET NULL',
    },
  },
  {
    sequelize,
    tableName: 'cf_program_taxonomy',
    indexes: [
      {
        unique: true,
        fields: ['level', 'branch_canonical'],
        name: 'idx_cf_program_taxonomy_level_branch',
      },
      {
        fields: ['discipline'],
        name: 'idx_cf_program_taxonomy_discipline',
      },
      {
        name: 'idx_cf_program_taxonomy_aliases_gin',
        // GIN index on aliases array — added in bootstrap DDL
        fields: ['aliases'],
        using: 'gin',
      },
    ],
  },
);
