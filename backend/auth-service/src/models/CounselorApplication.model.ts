import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// Counselor Application attributes
export interface CounselorApplicationAttributes {
  id: string;
  applicationNumber: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  specializations: string[];
  counselingTypes: string[];
  experience: number;
  education: string;
  institution: string;
  city: string;
  state: string;
  bio: string;
  hourlyRate: number;
  certifications: string[];
  languages: string[];
  availability: string[];
  sessionModes: string[];
  documents: {
    resume?: string;
    idProof?: string;
    certificates?: string[];
    licenseCopy?: string;
  };
  licenseNumber?: string;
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

export interface CounselorApplicationCreationAttributes extends Optional<CounselorApplicationAttributes, 'id' | 'applicationNumber' | 'userId' | 'avatar' | 'licenseNumber' | 'reviewNotes' | 'reviewedById' | 'reviewedByName' | 'reviewedAt' | 'approvedAt' | 'rejectedAt' | 'createdAt' | 'updatedAt'> {}

export class CounselorApplication extends Model<CounselorApplicationAttributes, CounselorApplicationCreationAttributes> implements CounselorApplicationAttributes {
  public id!: string;
  public applicationNumber!: string;
  public userId?: string;
  public name!: string;
  public email!: string;
  public phone!: string;
  public avatar?: string;
  public specializations!: string[];
  public counselingTypes!: string[];
  public experience!: number;
  public education!: string;
  public institution!: string;
  public city!: string;
  public state!: string;
  public bio!: string;
  public hourlyRate!: number;
  public certifications!: string[];
  public languages!: string[];
  public availability!: string[];
  public sessionModes!: string[];
  public documents!: {
    resume?: string;
    idProof?: string;
    certificates?: string[];
    licenseCopy?: string;
  };
  public licenseNumber?: string;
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

CounselorApplication.init(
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
    counselingTypes: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'counseling_types',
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
    sessionModes: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'session_modes',
    },
    documents: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    licenseNumber: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'license_number',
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
    tableName: 'counselor_applications',
    underscored: true,
    timestamps: true,
  }
);

export default CounselorApplication;
