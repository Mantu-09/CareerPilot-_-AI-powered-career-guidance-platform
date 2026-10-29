import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfChangeAction, CF_CHANGE_ACTIONS } from './constants';

interface CfChangeLogAttributes {
  id: string;
  entityType: string;
  entityId: string;
  action: CfChangeAction;
  oldValue: object | null;
  newValue: object | null;
  changedBy: string | null;
  changedAt: Date;
}

type CfChangeLogCreationAttributes = Optional<CfChangeLogAttributes,
  'id' | 'oldValue' | 'newValue' | 'changedBy' | 'changedAt'
>;

export class CfChangeLog extends Model<CfChangeLogAttributes, CfChangeLogCreationAttributes> implements CfChangeLogAttributes {
  declare id: string;
  declare entityType: string;
  declare entityId: string;
  declare action: CfChangeAction;
  declare oldValue: object | null;
  declare newValue: object | null;
  declare changedBy: string | null;
  declare changedAt: Date;
}

CfChangeLog.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    entityType: { type: DataTypes.STRING(50), allowNull: false },
    entityId: { type: DataTypes.UUID, allowNull: false },
    action: {
      type: DataTypes.STRING(20), allowNull: false,
      validate: { isIn: [CF_CHANGE_ACTIONS as unknown as string[]] },
    },
    oldValue: { type: DataTypes.JSONB, allowNull: true },
    newValue: { type: DataTypes.JSONB, allowNull: true },
    changedBy: { type: DataTypes.UUID, allowNull: true },
    changedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'cf_change_log',
    timestamps: false, // uses changedAt instead of createdAt/updatedAt
  },
);
