/**
 * Platform Feedback Model
 *
 * Stores user reviews and ratings for the CareerPilot platform.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export type FeedbackCategory =
  | 'general'
  | 'teachers'
  | 'counselors'
  | 'colleges'
  | 'accommodation'
  | 'ai-guide'
  | 'jobs'
  | 'study-tools';

interface FeedbackAttributes {
  id: string;
  user_id: string;
  user_name: string;
  user_role: string;
  rating: number;
  title: string;
  message: string;
  category: FeedbackCategory;
  helpful_count: number;
  created_at: Date;
  updated_at: Date;
}

interface FeedbackCreationAttributes
  extends Optional<FeedbackAttributes, 'id' | 'helpful_count' | 'created_at' | 'updated_at'> {}

class Feedback
  extends Model<FeedbackAttributes, FeedbackCreationAttributes>
  implements FeedbackAttributes
{
  public id!: string;
  public user_id!: string;
  public user_name!: string;
  public user_role!: string;
  public rating!: number;
  public title!: string;
  public message!: string;
  public category!: FeedbackCategory;
  public helpful_count!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

Feedback.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    user_name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    user_role: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'student',
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM(
        'general',
        'teachers',
        'counselors',
        'colleges',
        'accommodation',
        'ai-guide',
        'jobs',
        'study-tools'
      ),
      allowNull: false,
      defaultValue: 'general',
    },
    helpful_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'platform_feedback',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['user_id'] },
      { fields: ['category'] },
      { fields: ['rating'] },
      { fields: ['helpful_count'] },
      { fields: ['created_at'] },
    ],
  }
);

export default Feedback;
