import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Track paper downloads
export interface PaperDownloadAttributes {
  id: string;
  paperId: string;
  userId?: string;
  ipAddress?: string;
  userAgent?: string;
  downloadedAt: Date;
}

interface PaperDownloadCreationAttributes extends Optional<PaperDownloadAttributes, 'id' | 'downloadedAt'> {}

export class PaperDownload extends Model<PaperDownloadAttributes, PaperDownloadCreationAttributes> 
  implements PaperDownloadAttributes {
  public id!: string;
  public paperId!: string;
  public userId?: string;
  public ipAddress?: string;
  public userAgent?: string;
  public downloadedAt!: Date;
}

PaperDownload.init(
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
      allowNull: true,
    },
    ipAddress: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    downloadedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'paper_downloads',
    timestamps: false,
    indexes: [
      { fields: ['paperId'] },
      { fields: ['userId'] },
      { fields: ['downloadedAt'] },
    ],
  }
);

export default PaperDownload;
