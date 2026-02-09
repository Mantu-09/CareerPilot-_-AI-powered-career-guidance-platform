import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface TeacherAttributes {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  pincode?: string;
  coaching_name?: string;
  subjects: string; // JSON array as string
  grades: string; // JSON array as string (e.g., ["6-8", "9-10", "11-12"])
  qualifications: string;
  experience_years: number;
  rating?: number;
  total_reviews?: number;
  bio?: string;
  profile_image?: string;
  cover_image?: string;
  availability: string; // JSON object as string
  fee_range_min?: number;
  fee_range_max?: number;
  teaching_mode: string; // "online", "offline", "both"
  type: string; // "teacher", "counselor"
  verified: boolean;
  created_at?: Date;
  updated_at?: Date;
}

interface TeacherCreationAttributes extends Optional<TeacherAttributes, 'id' | 'pincode' | 'coaching_name' | 'rating' | 'total_reviews' | 'bio' | 'profile_image' | 'cover_image' | 'fee_range_min' | 'fee_range_max' | 'type'> {}

class Teacher extends Model<TeacherAttributes, TeacherCreationAttributes> implements TeacherAttributes {
  public id!: string;
  public name!: string;
  public email!: string;
  public phone!: string;
  public city!: string;
  public state!: string;
  public pincode?: string;
  public coaching_name?: string;
  public subjects!: string;
  public grades!: string;
  public qualifications!: string;
  public experience_years!: number;
  public rating?: number;
  public total_reviews?: number;
  public bio?: string;
  public profile_image?: string;
  public cover_image?: string;
  public availability!: string;
  public fee_range_min?: number;
  public fee_range_max?: number;
  public teaching_mode!: string;
  public type!: string;
  public verified!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Teacher.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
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
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    pincode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    coaching_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    subjects: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON array of subjects',
    },
    grades: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON array of grade levels',
    },
    qualifications: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    experience_years: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    rating: {
      type: DataTypes.FLOAT,
      allowNull: true,
      defaultValue: 0,
    },
    total_reviews: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    profile_image: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    cover_image: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    availability: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON object with available days/times',
    },
    fee_range_min: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    fee_range_max: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    teaching_mode: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'both',
      validate: {
        isIn: [['online', 'offline', 'both']],
      },
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'teacher',
      validate: {
        isIn: [['teacher', 'counselor']],
      },
    },
    verified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'teachers',
    timestamps: true,
    underscored: true,
  }
);

export default Teacher;
