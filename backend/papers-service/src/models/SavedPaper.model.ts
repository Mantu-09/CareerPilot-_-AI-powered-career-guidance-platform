import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Saved/Bookmarked Papers by Users
export interface SavedPaperAttributes {
  id: string;
  userId: string;
  paperId: string;
  notes?: string;
  createdAt?: Date;
}

interface SavedPaperCreationAttributes extends Optional<SavedPaperAttributes, 'id' | 'createdAt'> {}

export class SavedPaper extends Model<SavedPaperAttributes, SavedPaperCreationAttributes> 
  implements SavedPaperAttributes {
  public id!: string;
  public userId!: string;
  public paperId!: string;
  public notes?: string;
  public readonly createdAt!: Date;
}

SavedPaper.init(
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
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'saved_papers',
    timestamps: true,
    updatedAt: false,
    indexes: [
      { fields: ['userId'] },
      { fields: ['paperId'] },
      { unique: true, fields: ['userId', 'paperId'] },
    ],
  }
);

export default SavedPaper;
