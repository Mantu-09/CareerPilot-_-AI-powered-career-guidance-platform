import { DataTypes, Model, Optional } from 'sequelize';
import bcrypt from 'bcryptjs';
import { sequelize } from '../config/database';
import { UserRole, UserStatus } from '../types';

/**
 * User Attributes Interface
 */
interface UserAttributes {
  id: string;
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  phoneVerified: boolean;
  emailOtp?: string;
  emailOtpExpiry?: Date;
  phoneOtp?: string;
  phoneOtpExpiry?: Date;
  passwordResetToken?: string;
  passwordResetExpiry?: Date;
  sessionVersion: number;
  teacherVerified?: boolean;
  counselorVerified?: boolean;
  pgOwnerVerified?: boolean;
  lastLoginAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'passwordResetToken' | 'passwordResetExpiry' | 'sessionVersion' | 'createdAt' | 'updatedAt'> {}

/**
 * User Model
 */
class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare id: string;
  declare email: string;
  declare phone?: string;
  declare password: string;
  declare role: UserRole;
  declare status: UserStatus;
  declare emailVerified: boolean;
  declare phoneVerified: boolean;
  declare emailOtp?: string;
  declare emailOtpExpiry?: Date;
  declare phoneOtp?: string;
  declare phoneOtpExpiry?: Date;
  declare passwordResetToken?: string;
  declare passwordResetExpiry?: Date;
  declare sessionVersion: number;
  declare teacherVerified?: boolean;
  declare counselorVerified?: boolean;
  declare pgOwnerVerified?: boolean;
  declare lastLoginAt?: Date;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  /**
   * Hash password before saving
   */
  public async hashPassword(): Promise<void> {
    if (this.changed('password')) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }
  }

  /**
   * Validate password
   */
  public async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }

  /**
   * Convert to JSON (exclude password)
   */
  public toJSON(): Partial<UserAttributes> {
    const values = { ...this.get() } as any;
    delete values.password;
    delete values.emailOtp;
    delete values.emailOtpExpiry;
    delete values.phoneOtp;
    delete values.phoneOtpExpiry;
    delete values.passwordResetToken;
    delete values.passwordResetExpiry;
    delete values.sessionVersion;
    return values;
  }
}

/**
 * Initialize User Model
 */
User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM(...Object.values(UserRole)),
      allowNull: false,
      defaultValue: UserRole.STUDENT,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(UserStatus)),
      allowNull: false,
      defaultValue: UserStatus.PENDING_VERIFICATION,
    },
    emailVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    phoneVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    emailOtp: {
      type: DataTypes.STRING(6),
      allowNull: true,
    },
    emailOtpExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    phoneOtp: {
      type: DataTypes.STRING(6),
      allowNull: true,
    },
    phoneOtpExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    passwordResetToken: {
      type: DataTypes.STRING(128),
      allowNull: true,
    },
    passwordResetExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    sessionVersion: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    teacherVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    counselorVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    pgOwnerVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'users',
    hooks: {
      beforeCreate: async (user: User) => {
        await user.hashPassword();
      },
      beforeUpdate: async (user: User) => {
        await user.hashPassword();
      },
    },
  }
);

export default User;
