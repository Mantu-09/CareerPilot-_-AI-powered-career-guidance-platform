import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface PaperBookmarkAttributes {
  id: string;
  userId: string;
  paperId: string;
  createdAt?: Date;
}

interface PaperBookmarkCreationAttributes
  extends Optional<PaperBookmarkAttributes, 'id' | 'createdAt'> {}

export class PaperBookmark
  extends Model<PaperBookmarkAttributes, PaperBookmarkCreationAttributes>
  implements PaperBookmarkAttributes
{
  public id!: string;
  public userId!: string;
  public paperId!: string;
  public readonly createdAt!: Date;
}

PaperBookmark.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    paperId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'papers',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
  },
  {
    sequelize,
    tableName: 'paper_bookmarks',
    timestamps: true,
    updatedAt: false,
    indexes: [
      { fields: ['userId'] },
      { fields: ['paperId'] },
      { fields: ['userId', 'paperId'], unique: true },
    ],
  }
);

export default PaperBookmark;
