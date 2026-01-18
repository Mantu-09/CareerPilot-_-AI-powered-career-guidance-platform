import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface CounselorResourceAttributes {
  id: string;
  counselorId: string;
  title: string;
  description: string;
  type: 'document' | 'worksheet' | 'video' | 'audio' | 'link' | 'assessment' | 'exercise' | 'template';
  category: string;
  tags: string[];
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  thumbnailUrl?: string;
  externalUrl?: string;
  content?: string;
  duration?: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  targetAudience: string[];
  specializations: string[];
  isPublic: boolean;
  isSharedWithClients: boolean;
  sharedWithClients: string[];
  downloadCount: number;
  viewCount: number;
  rating: number;
  totalRatings: number;
  language: string;
  version: string;
  lastUpdated: Date;
  status: 'draft' | 'published' | 'archived';
  metadata?: object;
  createdAt?: Date;
  updatedAt?: Date;
}

interface CounselorResourceCreationAttributes extends Optional<CounselorResourceAttributes, 'id' | 'downloadCount' | 'viewCount' | 'rating' | 'totalRatings' | 'status'> {}

class CounselorResource extends Model<CounselorResourceAttributes, CounselorResourceCreationAttributes> implements CounselorResourceAttributes {
  public id!: string;
  public counselorId!: string;
  public title!: string;
  public description!: string;
  public type!: 'document' | 'worksheet' | 'video' | 'audio' | 'link' | 'assessment' | 'exercise' | 'template';
  public category!: string;
  public tags!: string[];
  public fileUrl?: string;
  public fileName?: string;
  public fileSize?: number;
  public fileType?: string;
  public thumbnailUrl?: string;
  public externalUrl?: string;
  public content?: string;
  public duration?: number;
  public difficulty!: 'beginner' | 'intermediate' | 'advanced';
  public targetAudience!: string[];
  public specializations!: string[];
  public isPublic!: boolean;
  public isSharedWithClients!: boolean;
  public sharedWithClients!: string[];
  public downloadCount!: number;
  public viewCount!: number;
  public rating!: number;
  public totalRatings!: number;
  public language!: string;
  public version!: string;
  public lastUpdated!: Date;
  public status!: 'draft' | 'published' | 'archived';
  public metadata?: object;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CounselorResource.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    counselorId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('document', 'worksheet', 'video', 'audio', 'link', 'assessment', 'exercise', 'template'),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    fileUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    fileName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    fileSize: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    fileType: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    thumbnailUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    externalUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    difficulty: {
      type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'),
      allowNull: false,
      defaultValue: 'beginner',
    },
    targetAudience: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    specializations: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isSharedWithClients: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    sharedWithClients: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    downloadCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    viewCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      defaultValue: 0,
    },
    totalRatings: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    language: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'English',
    },
    version: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: '1.0',
    },
    lastUpdated: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'archived'),
      allowNull: false,
      defaultValue: 'draft',
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'counselor_resources',
    modelName: 'CounselorResource',
  }
);

export default CounselorResource;
