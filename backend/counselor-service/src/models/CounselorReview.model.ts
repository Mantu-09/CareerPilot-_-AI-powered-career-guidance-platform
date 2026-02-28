import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface CounselorReviewAttributes {
  id: string;
  counselorId: string;
  clientId: string;
  appointmentId?: string;
  rating: number;
  title?: string;
  review: string;
  aspects: {
    professionalism?: number;
    communication?: number;
    helpfulness?: number;
    punctuality?: number;
    expertise?: number;
    valueForMoney?: number;
  };
  wouldRecommend: boolean;
  isVerified: boolean;
  isAnonymous: boolean;
  status: 'pending' | 'approved' | 'rejected' | 'flagged';
  moderationNotes?: string;
  moderatedAt?: Date;
  moderatedBy?: string;
  response?: string;
  respondedAt?: Date;
  helpfulCount: number;
  reportCount: number;
  reportReasons?: string[];
  tags: string[];
  isEdited: boolean;
  editedAt?: Date;
  originalReview?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface CounselorReviewCreationAttributes extends Optional<CounselorReviewAttributes, 'id' | 'isVerified' | 'isAnonymous' | 'status' | 'helpfulCount' | 'reportCount' | 'isEdited'> {}

class CounselorReview extends Model<CounselorReviewAttributes, CounselorReviewCreationAttributes> implements CounselorReviewAttributes {
  public id!: string;
  public counselorId!: string;
  public clientId!: string;
  public appointmentId?: string;
  public rating!: number;
  public title?: string;
  public review!: string;
  public aspects!: {
    professionalism?: number;
    communication?: number;
    helpfulness?: number;
    punctuality?: number;
    expertise?: number;
    valueForMoney?: number;
  };
  public wouldRecommend!: boolean;
  public isVerified!: boolean;
  public isAnonymous!: boolean;
  public status!: 'pending' | 'approved' | 'rejected' | 'flagged';
  public moderationNotes?: string;
  public moderatedAt?: Date;
  public moderatedBy?: string;
  public response?: string;
  public respondedAt?: Date;
  public helpfulCount!: number;
  public reportCount!: number;
  public reportReasons?: string[];
  public tags!: string[];
  public isEdited!: boolean;
  public editedAt?: Date;
  public originalReview?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CounselorReview.init(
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
    clientId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    appointmentId: {
      type: DataTypes.UUID,
      allowNull: true,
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
    review: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    aspects: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {},
    },
    wouldRecommend: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isAnonymous: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'flagged'),
      allowNull: false,
      defaultValue: 'pending',
    },
    moderationNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    moderatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    moderatedBy: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    response: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    respondedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    helpfulCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    reportCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    reportReasons: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    isEdited: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    editedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    originalReview: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'counselor_reviews',
    modelName: 'CounselorReview',
    underscored: true,
  }
);

export default CounselorReview;
