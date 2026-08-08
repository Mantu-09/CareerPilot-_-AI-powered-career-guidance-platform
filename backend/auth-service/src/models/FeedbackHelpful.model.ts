/**
 * Feedback Helpful Junction Table
 *
 * Tracks which users have marked which feedback entries as "helpful".
 * Prevents duplicate helpful marks per user.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface FeedbackHelpfulAttributes {
  id: string;
  feedback_id: string;
  user_id: string;
  created_at: Date;
}

interface FeedbackHelpfulCreationAttributes
  extends Optional<FeedbackHelpfulAttributes, 'id' | 'created_at'> {}

class FeedbackHelpful
  extends Model<FeedbackHelpfulAttributes, FeedbackHelpfulCreationAttributes>
  implements FeedbackHelpfulAttributes
{
  public id!: string;
  public feedback_id!: string;
  public user_id!: string;
  public created_at!: Date;
}

FeedbackHelpful.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    feedback_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'platform_feedback', key: 'id' },
      onDelete: 'CASCADE',
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'feedback_helpful',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['feedback_id', 'user_id'],
        name: 'unique_feedback_helpful',
      },
    ],
  }
);

export default FeedbackHelpful;
