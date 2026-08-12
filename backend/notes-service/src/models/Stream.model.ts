import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface StreamAttributes {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  order: number;
  isActive: boolean;
  // virtual counts (not stored, populated by queries)
  subjectCount?: number;
  notesCount?: number;
}

interface StreamCreationAttributes
  extends Optional<StreamAttributes, 'id' | 'icon' | 'description' | 'order' | 'isActive' | 'subjectCount' | 'notesCount'> {}

export class Stream extends Model<StreamAttributes, StreamCreationAttributes>
  implements StreamAttributes {
  public id!: string;
  public name!: string;
  public slug!: string;
  public icon?: string;
  public description?: string;
  public order!: number;
  public isActive!: boolean;
  public subjectCount?: number;
  public notesCount?: number;
}

Stream.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    name: { type: DataTypes.STRING(150), allowNull: false },
    slug: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    icon: { type: DataTypes.STRING(100), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    order: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 0 },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  {
    sequelize,
    tableName: 'streams',
    timestamps: false,
  }
);

export default Stream;