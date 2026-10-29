import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfSourceType, CfImportStatus, CF_SOURCE_TYPES, CF_IMPORT_STATUSES } from './constants';

interface CfImportRunAttributes {
  id: string;
  sourceType: CfSourceType;
  fileName: string;
  status: CfImportStatus;
  dryRun: boolean;
  rowsRead: number;
  inserted: number;
  updated: number;
  skipped: number;
  unchanged: number;
  errors: object | null;
  startedAt: Date;
  finishedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfImportRunCreationAttributes = Optional<CfImportRunAttributes, 'id' | 'status' | 'dryRun' | 'rowsRead' | 'inserted' | 'updated' | 'skipped' | 'unchanged' | 'errors' | 'startedAt' | 'finishedAt'>;

export class CfImportRun extends Model<CfImportRunAttributes, CfImportRunCreationAttributes> implements CfImportRunAttributes {
  declare id: string;
  declare sourceType: CfSourceType;
  declare fileName: string;
  declare status: CfImportStatus;
  declare dryRun: boolean;
  declare rowsRead: number;
  declare inserted: number;
  declare updated: number;
  declare skipped: number;
  declare unchanged: number;
  declare errors: object | null;
  declare startedAt: Date;
  declare finishedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfImportRun.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sourceType: {
      type: DataTypes.STRING(30), allowNull: false,
      validate: { isIn: [CF_SOURCE_TYPES as unknown as string[]] },
    },
    fileName: { type: DataTypes.STRING(500), allowNull: false },
    status: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'running',
      validate: { isIn: [CF_IMPORT_STATUSES as unknown as string[]] },
    },
    dryRun: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    rowsRead: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    inserted: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    updated: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    skipped: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    unchanged: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'unchanged',
    },
    errors: { type: DataTypes.JSONB, allowNull: true },
    startedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    finishedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'cf_import_runs' },
);
