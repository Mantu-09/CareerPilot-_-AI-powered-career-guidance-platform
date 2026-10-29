import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface CfUserShortlistAttributes {
  id: string;
  userId: string;
  collegeId: string;
  note: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfUserShortlistCreationAttributes = Optional<CfUserShortlistAttributes, 'id' | 'note'>;

export class CfUserShortlist extends Model<CfUserShortlistAttributes, CfUserShortlistCreationAttributes> implements CfUserShortlistAttributes {
  declare id: string;
  declare userId: string;
  declare collegeId: string;
  declare note: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfUserShortlist.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: {
      type: DataTypes.UUID, allowNull: false,
      // NO hard FK — the existing codebase avoids cross-table FKs for the users table
    },
    collegeId: {
      type: DataTypes.UUID, allowNull: false,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    note: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    tableName: 'cf_user_shortlists',
    indexes: [
      { unique: true, fields: ['user_id', 'college_id'], name: 'idx_cf_user_shortlists_unique' },
    ],
  },
);
