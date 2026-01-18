import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * College Attributes Interface
 */
interface CollegeAttributes {
  id: string;
  name: string;
  slug: string;
  short_name?: string;
  type: 'university' | 'college' | 'iit' | 'iim' | 'nit' | 'iiit' | 'medical' | 'law' | 'arts' | 'deemed';
  region: 'india' | 'world';
  location: string;
  city: string;
  state?: string;
  country: string;
  address?: string;
  website?: string;
  email?: string;
  phone?: string;
  description?: string;
  image?: string;
  logo?: string;
  established_year?: number;
  ranking_india?: number;
  ranking_global?: number;
  nirf_ranking?: number;
  rating: number;
  total_reviews: number;
  accreditations?: string; // JSON array
  facilities?: string; // JSON array
  intake_months?: string; // JSON array
  acceptance_rate?: number;
  student_count?: number;
  faculty_count?: number;
  campus_size_acres?: number;
  hostel_available: boolean;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

interface CollegeCreationAttributes extends Optional<CollegeAttributes, 
  'id' | 'slug' | 'rating' | 'total_reviews' | 'hostel_available' | 'is_active' | 'created_at' | 'updated_at'> {}

/**
 * College Model
 */
class College extends Model<CollegeAttributes, CollegeCreationAttributes> implements CollegeAttributes {
  public id!: string;
  public name!: string;
  public slug!: string;
  public short_name?: string;
  public type!: 'university' | 'college' | 'iit' | 'iim' | 'nit' | 'iiit' | 'medical' | 'law' | 'arts' | 'deemed';
  public region!: 'india' | 'world';
  public location!: string;
  public city!: string;
  public state?: string;
  public country!: string;
  public address?: string;
  public website?: string;
  public email?: string;
  public phone?: string;
  public description?: string;
  public image?: string;
  public logo?: string;
  public established_year?: number;
  public ranking_india?: number;
  public ranking_global?: number;
  public nirf_ranking?: number;
  public rating!: number;
  public total_reviews!: number;
  public accreditations?: string;
  public facilities?: string;
  public intake_months?: string;
  public acceptance_rate?: number;
  public student_count?: number;
  public faculty_count?: number;
  public campus_size_acres?: number;
  public hostel_available!: boolean;
  public is_active!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  /**
   * Get accreditations as array
   */
  public getAccreditations(): string[] {
    if (!this.accreditations) return [];
    try {
      return JSON.parse(this.accreditations);
    } catch {
      return [];
    }
  }

  /**
   * Get facilities as array
   */
  public getFacilities(): string[] {
    if (!this.facilities) return [];
    try {
      return JSON.parse(this.facilities);
    } catch {
      return [];
    }
  }

  /**
   * Generate slug from name
   */
  public static generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}

/**
 * Initialize College Model
 */
College.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(300),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(300),
      allowNull: false,
      unique: true,
    },
    short_name: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('university', 'college', 'iit', 'iim', 'nit', 'iiit', 'medical', 'law', 'arts', 'deemed'),
      allowNull: false,
    },
    region: {
      type: DataTypes.ENUM('india', 'world'),
      allowNull: false,
      defaultValue: 'india',
    },
    location: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    image: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    logo: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    established_year: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    ranking_india: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    ranking_global: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    nirf_ranking: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    rating: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    total_reviews: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    accreditations: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of accreditations',
    },
    facilities: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of facilities',
    },
    intake_months: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of intake months',
    },
    acceptance_rate: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    student_count: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    faculty_count: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    campus_size_acres: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    hostel_available: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: 'College',
    tableName: 'colleges',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: (college) => {
        if (!college.slug) {
          college.slug = College.generateSlug(college.name);
        }
      },
    },
    indexes: [
      { fields: ['type'] },
      { fields: ['region'] },
      { fields: ['city'] },
      { fields: ['state'] },
      { fields: ['country'] },
      { fields: ['ranking_india'] },
    ],
  }
);

export default College;
