import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface CfSourceAttributes {
  id: string;
  sourceName: string;
  sourceUrl: string | null;
  documentType: string | null;
  academicYear: string | null;
  retrievedAt: Date | null;
  licenseNote: string | null;
  fileChecksum: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfSourceCreationAttributes = Optional<CfSourceAttributes, 'id' | 'sourceUrl' | 'documentType' | 'academicYear' | 'retrievedAt' | 'licenseNote' | 'fileChecksum'>;

export class CfSource extends Model<CfSourceAttributes, CfSourceCreationAttributes> implements CfSourceAttributes {
  declare id: string;
  declare sourceName: string;
  declare sourceUrl: string | null;
  declare documentType: string | null;
  declare academicYear: string | null;
  declare retrievedAt: Date | null;
  declare licenseNote: string | null;
  declare fileChecksum: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfSource.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sourceName: { type: DataTypes.STRING(255), allowNull: false },
    sourceUrl: { type: DataTypes.TEXT, allowNull: true },
    documentType: { type: DataTypes.STRING(100), allowNull: true },
    academicYear: { type: DataTypes.STRING(20), allowNull: true },
    retrievedAt: { type: DataTypes.DATE, allowNull: true },
    licenseNote: { type: DataTypes.TEXT, allowNull: true },
    fileChecksum: { type: DataTypes.STRING(128), allowNull: true },
  },
  { sequelize, tableName: 'cf_sources' },
);
