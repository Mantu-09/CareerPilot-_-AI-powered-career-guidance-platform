import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface FAQAttributes {
  id: number;
  question: string;
  answer: string;
  category: string;
  tags?: string[];
  order: number;
  isActive: boolean;
  viewCount: number;
  helpfulCount: number;
  notHelpfulCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface FAQCreationAttributes extends Optional<FAQAttributes, 'id' | 'order' | 'isActive' | 'viewCount' | 'helpfulCount' | 'notHelpfulCount'> {}

class FAQ extends Model<FAQAttributes, FAQCreationAttributes> implements FAQAttributes {
  public id!: number;
  public question!: string;
  public answer!: string;
  public category!: string;
  public tags?: string[];
  public order!: number;
  public isActive!: boolean;
  public viewCount!: number;
  public helpfulCount!: number;
  public notHelpfulCount!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

FAQ.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    question: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    answer: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'general'
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active'
    },
    viewCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'view_count'
    },
    helpfulCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'helpful_count'
    },
    notHelpfulCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'not_helpful_count'
    }
  },
  {
    sequelize,
    tableName: 'faqs',
    modelName: 'FAQ'
  }
);

export default FAQ;
