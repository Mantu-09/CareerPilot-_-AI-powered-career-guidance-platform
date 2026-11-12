import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfImportRawFileAttributes {
  id: string;
  importRunId: string | null;
  sourceId: string | null;
  filePath: string;
  sha256: string;
  year: number;
  round: number | null;
  fileFormat: string | null;
  byteSize: number | null;
  archivedAt: Date;
  parsedAt: Date | null;
  rowCount: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfImportRawFileCreationAttributes = Optional<
  CfImportRawFileAttributes,
  | 'id'
  | 'importRunId'
  | 'sourceId'
  | 'round'
  | 'fileFormat'
  | 'byteSize'
  | 'archivedAt'
  | 'parsedAt'
  | 'rowCount'
>;

export class CfImportRawFile
  extends Model<CfImportRawFileAttributes, CfImportRawFileCreationAttributes>
  implements CfImportRawFileAttributes
{
  declare id: string;
  declare importRunId: string | null;
  declare sourceId: string | null;
  declare filePath: string;
  declare sha256: string;
  declare year: number;
  declare round: number | null;
  declare fileFormat: string | null;
  declare byteSize: number | null;
  declare archivedAt: Date;
  declare parsedAt: Date | null;
  declare rowCount: number | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfImportRawFile.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    importRunId: { type: DataTypes.UUID, allowNull: true, field: 'import_run_id' },
    sourceId: { type: DataTypes.UUID, allowNull: true, field: 'source_id' },
    filePath: { type: DataTypes.TEXT, allowNull: false, field: 'file_path' },
    sha256: { type: DataTypes.STRING(64), allowNull: false },
    year: { type: DataTypes.INTEGER, allowNull: false },
    round: { type: DataTypes.INTEGER, allowNull: true },
    fileFormat: { type: DataTypes.STRING(20), allowNull: true, field: 'file_format' },
    byteSize: { type: DataTypes.BIGINT, allowNull: true, field: 'byte_size' },
    archivedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'archived_at' },
    parsedAt: { type: DataTypes.DATE, allowNull: true, field: 'parsed_at' },
    rowCount: { type: DataTypes.INTEGER, allowNull: true, field: 'row_count' },
  },
  {
    sequelize,
    tableName: 'cf_import_raw_files',
    underscored: true,
    indexes: [
      { fields: ['import_run_id'] },
      { fields: ['sha256'] },
      { fields: ['year', 'round'] },
    ],
  },
);
