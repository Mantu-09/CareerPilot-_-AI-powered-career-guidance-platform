/**
 * Tutor Review Model
 * 
 * Stores reviews and ratings given by users to home tutors.
 * A DB trigger on the tutor_reviews table automatically updates
 * the home_tutors rating & total_reviews columns.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface TutorReviewAttributes {
  id: string;
  tutor_id: string;
  user_id: string;
  rating: number;
  review_text?: string;
  is_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

interface TutorReviewCreationAttributes extends Optional<TutorReviewAttributes,
  'id' | 'review_text' | 'is_verified' | 'created_at' | 'updated_at'
> {}

class TutorReview extends Model<TutorReviewAttributes, TutorReviewCreationAttributes>
  implements TutorReviewAttributes {
  public id!: string;
  public tutor_id!: string;
  public user_id!: string;
  public rating!: number;
  public review_text?: string;
  public is_verified!: boolean;
  public created_at!: Date;
  public updated_at!: Date;
}

TutorReview.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tutor_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'home_tutors', key: 'id' },
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
    },
    review_text: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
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
    tableName: 'tutor_reviews',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'tutor_id'],
        name: 'unique_user_tutor_review',
      },
    ],
  }
);

export default TutorReview;
