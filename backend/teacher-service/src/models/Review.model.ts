import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Review Attributes Interface
 */
interface ReviewAttributes {
  id: string;
  user_id: string;
  reviewable_type: 'teacher' | 'coaching_institute' | 'college';
  reviewable_id: string;
  rating: number;
  title?: string;
  content?: string;
  pros?: string; // JSON array
  cons?: string; // JSON array
  is_verified: boolean;
  helpful_count: number;
  created_at?: Date;
  updated_at?: Date;
}

interface ReviewCreationAttributes extends Optional<ReviewAttributes, 
  'id' | 'title' | 'content' | 'pros' | 'cons' | 'is_verified' | 'helpful_count' | 'created_at' | 'updated_at'> {}

/**
 * Review Model
 */
class Review extends Model<ReviewAttributes, ReviewCreationAttributes> implements ReviewAttributes {
  public id!: string;
  public user_id!: string;
  public reviewable_type!: 'teacher' | 'coaching_institute' | 'college';
  public reviewable_id!: string;
  public rating!: number;
  public title?: string;
  public content?: string;
  public pros?: string;
  public cons?: string;
  public is_verified!: boolean;
  public helpful_count!: number;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  /**
   * Get pros as array
   */
  public getPros(): string[] {
    if (!this.pros) return [];
    try {
      return JSON.parse(this.pros);
    } catch {
      return [];
    }
  }

  /**
   * Get cons as array
   */
  public getCons(): string[] {
    if (!this.cons) return [];
    try {
      return JSON.parse(this.cons);
    } catch {
      return [];
    }
  }
}

/**
 * Initialize Review Model
 */
Review.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    reviewable_type: {
      type: DataTypes.ENUM('teacher', 'coaching_institute', 'college'),
      allowNull: false,
    },
    reviewable_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5,
      },
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    pros: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of pros',
    },
    cons: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of cons',
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    helpful_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: 'Review',
    tableName: 'reviews',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['reviewable_type', 'reviewable_id'],
      },
      {
        fields: ['user_id'],
      },
    ],
  }
);

export default Review;
