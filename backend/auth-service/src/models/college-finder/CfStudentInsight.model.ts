import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type InsightModerationStatus = 'pending' | 'approved' | 'rejected';

export interface CfStudentInsightAttributes {
  id: string;
  collegeId: string;
  userId: string;
  isVerifiedStudent: boolean;
  enrollmentBatchYear?: number | null;
  graduationYear?: number | null;
  programName?: string | null;
  hostelRating: number;
  facultyRating: number;
  placementRealityRating: number;
  campusSafetyRating: number;
  costSurprisesRating: number;
  reviewText?: string | null;
  displayAttributionConsent: boolean;
  moderationStatus: InsightModerationStatus;
  moderatedBy?: string | null;
  moderatedAt?: Date | null;
  rejectionReason?: string | null;
  reportCount: number;
  isTakenDown: boolean;
  takedownReason?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfStudentInsightCreationAttributes = Optional<
  CfStudentInsightAttributes,
  | 'id'
  | 'isVerifiedStudent'
  | 'enrollmentBatchYear'
  | 'graduationYear'
  | 'programName'
  | 'reviewText'
  | 'displayAttributionConsent'
  | 'moderationStatus'
  | 'moderatedBy'
  | 'moderatedAt'
  | 'rejectionReason'
  | 'reportCount'
  | 'isTakenDown'
  | 'takedownReason'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfStudentInsight
  extends Model<CfStudentInsightAttributes, CfStudentInsightCreationAttributes>
  implements CfStudentInsightAttributes
{
  declare id: string;
  declare collegeId: string;
  declare userId: string;
  declare isVerifiedStudent: boolean;
  declare enrollmentBatchYear: number | null;
  declare graduationYear: number | null;
  declare programName: string | null;
  declare hostelRating: number;
  declare facultyRating: number;
  declare placementRealityRating: number;
  declare campusSafetyRating: number;
  declare costSurprisesRating: number;
  declare reviewText: string | null;
  declare displayAttributionConsent: boolean;
  declare moderationStatus: InsightModerationStatus;
  declare moderatedBy: string | null;
  declare moderatedAt: Date | null;
  declare rejectionReason: string | null;
  declare reportCount: number;
  declare isTakenDown: boolean;
  declare takedownReason: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfStudentInsight.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    isVerifiedStudent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_verified_student',
    },
    enrollmentBatchYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'enrollment_batch_year',
    },
    graduationYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'graduation_year',
    },
    programName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'program_name',
    },
    hostelRating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
      field: 'hostel_rating',
    },
    facultyRating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
      field: 'faculty_rating',
    },
    placementRealityRating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
      field: 'placement_reality_rating',
    },
    campusSafetyRating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
      field: 'campus_safety_rating',
    },
    costSurprisesRating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
      field: 'cost_surprises_rating',
    },
    reviewText: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'review_text',
    },
    displayAttributionConsent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'display_attribution_consent',
    },
    moderationStatus: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'pending',
      field: 'moderation_status',
    },
    moderatedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'moderated_by',
    },
    moderatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'moderated_at',
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'rejection_reason',
    },
    reportCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'report_count',
    },
    isTakenDown: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_taken_down',
    },
    takedownReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'takedown_reason',
    },
  },
  {
    sequelize,
    tableName: 'cf_student_insights',
    timestamps: true,
    underscored: true,
  }
);
