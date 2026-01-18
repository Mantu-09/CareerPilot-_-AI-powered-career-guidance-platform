import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * UserProfile Attributes Interface
 */
interface UserProfileAttributes {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  avatarUrl?: string;
  city?: string;
  state?: string;
  country: string;
  pincode?: string;
  currentClass?: string;
  schoolCollege?: string;
  stream?: string;
  targetExams?: string; // JSON array as string
  interests?: string; // JSON array as string
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserProfileCreationAttributes extends Optional<UserProfileAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

/**
 * UserProfile Model
 */
class UserProfile extends Model<UserProfileAttributes, UserProfileCreationAttributes> implements UserProfileAttributes {
  public id!: string;
  public userId!: string;
  public firstName!: string;
  public lastName!: string;
  public dateOfBirth?: Date;
  public gender?: 'male' | 'female' | 'other';
  public avatarUrl?: string;
  public city?: string;
  public state?: string;
  public country!: string;
  public pincode?: string;
  public currentClass?: string;
  public schoolCollege?: string;
  public stream?: string;
  public targetExams?: string;
  public interests?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  /**
   * Get full name
   */
  public get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  /**
   * Get target exams as array
   */
  public getTargetExams(): string[] {
    if (!this.targetExams) return [];
    try {
      return JSON.parse(this.targetExams);
    } catch {
      return [];
    }
  }

  /**
   * Get interests as array
   */
  public getInterests(): string[] {
    if (!this.interests) return [];
    try {
      return JSON.parse(this.interests);
    } catch {
      return [];
    }
  }
}

/**
 * Initialize UserProfile Model
 */
UserProfile.init(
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
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'first_name',
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'last_name',
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'date_of_birth',
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true,
    },
    avatarUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'avatar_url',
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'India',
    },
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    currentClass: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'current_class',
    },
    schoolCollege: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'school_college',
    },
    stream: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    targetExams: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'target_exams',
      comment: 'JSON array of target exams',
    },
    interests: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of interests',
    },
  },
  {
    sequelize,
    modelName: 'UserProfile',
    tableName: 'user_profiles',
    timestamps: true,
    underscored: true,
  }
);

export default UserProfile;
