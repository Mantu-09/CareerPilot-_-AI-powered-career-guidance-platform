import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Promotion model — teachers create promotional banners & success stories
 * to attract students. Max 3 years of success stories displayed publicly.
 */
interface PromotionAttributes {
  id: string;
  teacherId: string;
  title: string;
  description?: string;
  bannerImage?: string;       // Cloudinary URL or relative path
  type: 'promotion' | 'success_story';
  year: number;               // e.g. 2024, 2023
  studentResults?: object;    // JSON array: [{name, marks, achievement, exam}]
  highlights?: string;        // Short summary: "15 students scored 90%+"
  status: 'active' | 'draft' | 'archived';
  isPublished: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PromotionCreationAttributes extends Optional<PromotionAttributes,
  'id' | 'description' | 'bannerImage' | 'studentResults' | 'highlights' | 'status' | 'isPublished' | 'createdAt' | 'updatedAt'> {}

class Promotion extends Model<PromotionAttributes, PromotionCreationAttributes> implements PromotionAttributes {
  public id!: string;
  public teacherId!: string;
  public title!: string;
  public description?: string;
  public bannerImage?: string;
  public type!: 'promotion' | 'success_story';
  public year!: number;
  public studentResults?: object;
  public highlights?: string;
  public status!: 'active' | 'draft' | 'archived';
  public isPublished!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Promotion.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'teacher_id',
    },
    title: {
      type: DataTypes.STRING(300),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    bannerImage: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'banner_image',
    },
    type: {
      type: DataTypes.ENUM('promotion', 'success_story'),
      allowNull: false,
      defaultValue: 'promotion',
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    studentResults: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'student_results',
      defaultValue: [],
    },
    highlights: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('active', 'draft', 'archived'),
      defaultValue: 'active',
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_published',
    },
  },
  {
    sequelize,
    tableName: 'teacher_promotions',
    timestamps: true,
    underscored: true,
  }
);

export default Promotion;
