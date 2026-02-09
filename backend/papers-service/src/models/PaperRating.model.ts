import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Paper Ratings
export interface PaperRatingAttributes {
  id: string;
  paperId: string;
  userId: string;
  rating: number; // 1-5
  review?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PaperRatingCreationAttributes extends Optional<PaperRatingAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class PaperRating extends Model<PaperRatingAttributes, PaperRatingCreationAttributes> 
  implements PaperRatingAttributes {
  public id!: string;
  public paperId!: string;
  public userId!: string;
  public rating!: number;
  public review?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

PaperRating.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    paperId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'papers',
        key: 'id',
      },
    },
    userId: {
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
    review: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'paper_ratings',
    timestamps: true,
    indexes: [
      { fields: ['paperId'] },
      { fields: ['userId'] },
      { unique: true, fields: ['paperId', 'userId'] },
    ],
  }
);

export default PaperRating;
