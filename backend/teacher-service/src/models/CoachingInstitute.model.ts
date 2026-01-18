import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * CoachingInstitute Attributes Interface
 */
interface CoachingInstituteAttributes {
  id: string;
  name: string;
  slug: string;
  type: 'coaching' | 'tuition' | 'academy';
  address: string;
  city: string;
  state: string;
  pincode?: string;
  phone?: string;
  email?: string;
  website?: string;
  description?: string;
  image?: string;
  logo?: string;
  specializations: string; // JSON array
  courses?: string; // JSON array
  facilities?: string; // JSON array
  fee_range_min?: number;
  fee_range_max?: number;
  batch_size?: string;
  rating: number;
  total_reviews: number;
  established_year?: number;
  success_rate?: number;
  top_rankers?: number;
  verified: boolean;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

interface CoachingInstituteCreationAttributes extends Optional<CoachingInstituteAttributes, 
  'id' | 'slug' | 'rating' | 'total_reviews' | 'verified' | 'is_active' | 'created_at' | 'updated_at'> {}

/**
 * CoachingInstitute Model
 */
class CoachingInstitute extends Model<CoachingInstituteAttributes, CoachingInstituteCreationAttributes> 
  implements CoachingInstituteAttributes {
  
  public id!: string;
  public name!: string;
  public slug!: string;
  public type!: 'coaching' | 'tuition' | 'academy';
  public address!: string;
  public city!: string;
  public state!: string;
  public pincode?: string;
  public phone?: string;
  public email?: string;
  public website?: string;
  public description?: string;
  public image?: string;
  public logo?: string;
  public specializations!: string;
  public courses?: string;
  public facilities?: string;
  public fee_range_min?: number;
  public fee_range_max?: number;
  public batch_size?: string;
  public rating!: number;
  public total_reviews!: number;
  public established_year?: number;
  public success_rate?: number;
  public top_rankers?: number;
  public verified!: boolean;
  public is_active!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  /**
   * Get specializations as array
   */
  public getSpecializations(): string[] {
    if (!this.specializations) return [];
    try {
      return JSON.parse(this.specializations);
    } catch {
      return [];
    }
  }

  /**
   * Get courses as array
   */
  public getCourses(): string[] {
    if (!this.courses) return [];
    try {
      return JSON.parse(this.courses);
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
 * Initialize CoachingInstitute Model
 */
CoachingInstitute.init(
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
    type: {
      type: DataTypes.ENUM('coaching', 'tuition', 'academy'),
      allowNull: false,
      defaultValue: 'coaching',
    },
    address: {
      type: DataTypes.TEXT,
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
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING(500),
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
    specializations: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON array of specializations like IIT-JEE, NEET, UPSC',
    },
    courses: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of course names',
    },
    facilities: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of facilities',
    },
    fee_range_min: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    fee_range_max: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    batch_size: {
      type: DataTypes.STRING(50),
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
    established_year: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    success_rate: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    top_rankers: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    verified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: 'CoachingInstitute',
    tableName: 'coaching_institutes',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: (institute) => {
        if (!institute.slug) {
          institute.slug = CoachingInstitute.generateSlug(institute.name);
        }
      },
    },
  }
);

export default CoachingInstitute;
