import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Extended Teacher Profile for authenticated teachers
 */
interface TeacherProfileAttributes {
  id: string;
  userId: string; // Links to auth-service user
  teacherId: string; // Links to Teacher model
  verificationStatus: string;
  documentsSubmitted: boolean;
  backgroundCheckStatus: string;
  bankAccountVerified: boolean;
  taxInfoSubmitted: boolean;
  profileCompletionPercentage: number;
  totalStudents: number;
  totalClasses: number;
  totalHoursTaught: number;
  totalEarnings: number;
  currentMonthEarnings: number;
  averageRating: number;
  responseRate: number;
  responseTime: number; // in minutes
  acceptanceRate: number;
  completionRate: number;
  badges: string; // JSON array
  achievements: string; // JSON array
  specializations: string; // JSON array
  certifications: string; // JSON array
  languagesSpoken: string; // JSON array
  socialLinks: string; // JSON object
  videoIntroUrl?: string;
  demoClassUrl?: string;
  preferredPaymentMethod: string;
  bankDetails: string; // Encrypted JSON
  upiId?: string;
  notificationPreferences: string; // JSON object
  isAvailableForDemo: boolean;
  instantBookingEnabled: boolean;
  minNoticeHours: number;
  maxStudentsPerClass: number;
  cancellationPolicy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TeacherProfileCreationAttributes extends Optional<TeacherProfileAttributes, 
  'id' | 'verificationStatus' | 'documentsSubmitted' | 'backgroundCheckStatus' | 
  'bankAccountVerified' | 'taxInfoSubmitted' | 'profileCompletionPercentage' |
  'totalStudents' | 'totalClasses' | 'totalHoursTaught' | 'totalEarnings' |
  'currentMonthEarnings' | 'averageRating' | 'responseRate' | 'responseTime' |
  'acceptanceRate' | 'completionRate' | 'badges' | 'achievements' | 'specializations' |
  'certifications' | 'languagesSpoken' | 'socialLinks' | 'videoIntroUrl' | 'demoClassUrl' |
  'preferredPaymentMethod' | 'bankDetails' | 'upiId' | 'notificationPreferences' |
  'isAvailableForDemo' | 'instantBookingEnabled' | 'minNoticeHours' | 'maxStudentsPerClass' |
  'cancellationPolicy' | 'createdAt' | 'updatedAt'> {}

class TeacherProfile extends Model<TeacherProfileAttributes, TeacherProfileCreationAttributes> 
  implements TeacherProfileAttributes {
  public id!: string;
  public userId!: string;
  public teacherId!: string;
  public verificationStatus!: string;
  public documentsSubmitted!: boolean;
  public backgroundCheckStatus!: string;
  public bankAccountVerified!: boolean;
  public taxInfoSubmitted!: boolean;
  public profileCompletionPercentage!: number;
  public totalStudents!: number;
  public totalClasses!: number;
  public totalHoursTaught!: number;
  public totalEarnings!: number;
  public currentMonthEarnings!: number;
  public averageRating!: number;
  public responseRate!: number;
  public responseTime!: number;
  public acceptanceRate!: number;
  public completionRate!: number;
  public badges!: string;
  public achievements!: string;
  public specializations!: string;
  public certifications!: string;
  public languagesSpoken!: string;
  public socialLinks!: string;
  public videoIntroUrl?: string;
  public demoClassUrl?: string;
  public preferredPaymentMethod!: string;
  public bankDetails!: string;
  public upiId?: string;
  public notificationPreferences!: string;
  public isAvailableForDemo!: boolean;
  public instantBookingEnabled!: boolean;
  public minNoticeHours!: number;
  public maxStudentsPerClass!: number;
  public cancellationPolicy!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

TeacherProfile.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'user_id',
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'teacher_id',
    },
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'under_review', 'approved', 'rejected', 'suspended'),
      defaultValue: 'pending',
      field: 'verification_status',
    },
    documentsSubmitted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'documents_submitted',
    },
    backgroundCheckStatus: {
      type: DataTypes.ENUM('not_started', 'pending', 'passed', 'failed'),
      defaultValue: 'not_started',
      field: 'background_check_status',
    },
    bankAccountVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'bank_account_verified',
    },
    taxInfoSubmitted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'tax_info_submitted',
    },
    profileCompletionPercentage: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'profile_completion_percentage',
    },
    totalStudents: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_students',
    },
    totalClasses: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_classes',
    },
    totalHoursTaught: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      field: 'total_hours_taught',
    },
    totalEarnings: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: 'total_earnings',
    },
    currentMonthEarnings: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      field: 'current_month_earnings',
    },
    averageRating: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      field: 'average_rating',
    },
    responseRate: {
      type: DataTypes.FLOAT,
      defaultValue: 100,
      field: 'response_rate',
    },
    responseTime: {
      type: DataTypes.INTEGER,
      defaultValue: 60,
      field: 'response_time',
    },
    acceptanceRate: {
      type: DataTypes.FLOAT,
      defaultValue: 100,
      field: 'acceptance_rate',
    },
    completionRate: {
      type: DataTypes.FLOAT,
      defaultValue: 100,
      field: 'completion_rate',
    },
    badges: {
      type: DataTypes.TEXT,
      defaultValue: '[]',
    },
    achievements: {
      type: DataTypes.TEXT,
      defaultValue: '[]',
    },
    specializations: {
      type: DataTypes.TEXT,
      defaultValue: '[]',
    },
    certifications: {
      type: DataTypes.TEXT,
      defaultValue: '[]',
    },
    languagesSpoken: {
      type: DataTypes.TEXT,
      defaultValue: '["English", "Hindi"]',
      field: 'languages_spoken',
    },
    socialLinks: {
      type: DataTypes.TEXT,
      defaultValue: '{}',
      field: 'social_links',
    },
    videoIntroUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'video_intro_url',
    },
    demoClassUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'demo_class_url',
    },
    preferredPaymentMethod: {
      type: DataTypes.ENUM('bank_transfer', 'upi', 'both'),
      defaultValue: 'bank_transfer',
      field: 'preferred_payment_method',
    },
    bankDetails: {
      type: DataTypes.TEXT,
      defaultValue: '{}',
      field: 'bank_details',
    },
    upiId: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'upi_id',
    },
    notificationPreferences: {
      type: DataTypes.TEXT,
      defaultValue: '{"email": true, "sms": true, "push": true, "bookingAlerts": true, "messageAlerts": true}',
      field: 'notification_preferences',
    },
    isAvailableForDemo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_available_for_demo',
    },
    instantBookingEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'instant_booking_enabled',
    },
    minNoticeHours: {
      type: DataTypes.INTEGER,
      defaultValue: 24,
      field: 'min_notice_hours',
    },
    maxStudentsPerClass: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      field: 'max_students_per_class',
    },
    cancellationPolicy: {
      type: DataTypes.ENUM('flexible', 'moderate', 'strict'),
      defaultValue: 'moderate',
      field: 'cancellation_policy',
    },
  },
  {
    sequelize,
    tableName: 'teacher_profiles',
    timestamps: true,
    underscored: true,
  }
);

export default TeacherProfile;
