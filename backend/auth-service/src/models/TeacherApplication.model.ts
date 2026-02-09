import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// Teacher Application attributes
export interface TeacherApplicationAttributes {
  id: string;
  applicationNumber: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  specializations: string[];
  experience: number;
  education: string;
  institution: string;
  coachingName?: string;
  city: string;
  state: string;
  bio: string;
  hourlyRate: number;
  certifications: string[];
  languages: string[];
  availability: string[];
  documents: {
    resume?: string;
    idProof?: string;
    certificates?: string[];
    coachingPhoto?: string | null;
  };
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  reviewNotes?: string;
  reviewedById?: string;
  reviewedByName?: string;
  reviewedAt?: Date;
  approvedAt?: Date;
  rejectedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeacherApplicationCreationAttributes extends Optional<TeacherApplicationAttributes, 'id' | 'applicationNumber' | 'userId' | 'avatar' | 'reviewNotes' | 'reviewedById' | 'reviewedByName' | 'reviewedAt' | 'approvedAt' | 'rejectedAt' | 'createdAt' | 'updatedAt'> {}

export class TeacherApplication extends Model<TeacherApplicationAttributes, TeacherApplicationCreationAttributes> implements TeacherApplicationAttributes {
  public id!: string;
  public applicationNumber!: string;
  public userId?: string;
  public name!: string;
  public email!: string;
  public phone!: string;
  public avatar?: string;
  public specializations!: string[];
  public experience!: number;
  public education!: string;
  public institution!: string;
  public coachingName?: string;
  public city!: string;
  public state!: string;
  public bio!: string;
  public hourlyRate!: number;
  public certifications!: string[];
  public languages!: string[];
  public availability!: string[];
  public documents!: {
    resume?: string;
    idProof?: string;
    certificates?: string[];
    coachingPhoto?: string | null;
  };
  public status!: 'pending' | 'approved' | 'rejected' | 'under_review';
  public reviewNotes?: string;
  public reviewedById?: string;
  public reviewedByName?: string;
  public reviewedAt?: Date;
  public approvedAt?: Date;
  public rejectedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

TeacherApplication.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    applicationNumber: {
      type: DataTypes.STRING(20),
      unique: true,
      allowNull: false,
      field: 'application_number',
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id',
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    avatar: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    specializations: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    experience: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    education: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    institution: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    coachingName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'coaching_name',
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    hourlyRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'hourly_rate',
    },
    certifications: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    languages: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    availability: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    documents: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'under_review'),
      allowNull: false,
      defaultValue: 'pending',
    },
    reviewNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'review_notes',
    },
    reviewedById: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'reviewed_by_id',
    },
    reviewedByName: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'reviewed_by_name',
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'reviewed_at',
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'approved_at',
    },
    rejectedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'rejected_at',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    tableName: 'teacher_applications',
    underscored: true,
    timestamps: true,
  }
);

export default TeacherApplication;
