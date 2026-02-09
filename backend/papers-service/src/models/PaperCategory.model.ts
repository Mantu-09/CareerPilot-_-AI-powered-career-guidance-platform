import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Paper Category: School, College, Competitive
export interface PaperCategoryAttributes {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  order: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PaperCategoryCreationAttributes extends Optional<PaperCategoryAttributes, 'id' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class PaperCategory extends Model<PaperCategoryAttributes, PaperCategoryCreationAttributes> 
  implements PaperCategoryAttributes {
  public id!: string;
  public name!: string;
  public slug!: string;
  public description!: string;
  public icon!: string;
  public order!: number;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

PaperCategory.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    icon: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: 'FileText',
    },
    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'paper_categories',
    timestamps: true,
  }
);

export default PaperCategory;
