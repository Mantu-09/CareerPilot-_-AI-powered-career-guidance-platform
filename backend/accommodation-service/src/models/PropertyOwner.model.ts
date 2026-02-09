import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// ============================================
// Property Owner Interfaces
// ============================================
export interface PropertyOwnerAttributes {
  id: string;
  user_id?: string;
  owner_name: string;
  owner_type: 'individual' | 'company' | 'agent';
  company_name?: string;
  phone: string;
  alternate_phone?: string;
  email: string;
  whatsapp_number?: string;
  
  // Address
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  
  // Verification
  aadhar_number?: string;
  pan_number?: string;
  gst_number?: string;
  is_verified: boolean;
  verification_status: 'pending' | 'verified' | 'rejected' | 'expired';
  verified_at?: Date;
  verification_notes?: string;
  
  // Stats
  rating: number;
  total_reviews: number;
  total_properties: number;
  response_rate: number;
  response_time_hours: number;
  
  // Profile
  profile_image?: string;
  bio?: string;
  languages?: string;
  
  // Subscription
  subscription_plan: 'free' | 'premium' | 'business';
  subscription_expires_at?: Date;
  
  // Status
  is_active: boolean;
  last_active_at?: Date;
  
  created_at?: Date;
  updated_at?: Date;
}

interface PropertyOwnerCreationAttributes extends Optional<PropertyOwnerAttributes, 
  'id' | 'owner_type' | 'is_verified' | 'verification_status' | 'rating' | 'total_reviews' | 
  'total_properties' | 'response_rate' | 'response_time_hours' | 'subscription_plan' | 'is_active'> {}

// ============================================
// Property Owner Model
// ============================================
class PropertyOwner extends Model<PropertyOwnerAttributes, PropertyOwnerCreationAttributes> 
  implements PropertyOwnerAttributes {
  
  public id!: string;
  public user_id?: string;
  public owner_name!: string;
  public owner_type!: 'individual' | 'company' | 'agent';
  public company_name?: string;
  public phone!: string;
  public alternate_phone?: string;
  public email!: string;
  public whatsapp_number?: string;
  
  public address_line1?: string;
  public address_line2?: string;
  public city?: string;
  public state?: string;
  public pincode?: string;
  
  public aadhar_number?: string;
  public pan_number?: string;
  public gst_number?: string;
  public is_verified!: boolean;
  public verification_status!: 'pending' | 'verified' | 'rejected' | 'expired';
  public verified_at?: Date;
  public verification_notes?: string;
  
  public rating!: number;
  public total_reviews!: number;
  public total_properties!: number;
  public response_rate!: number;
  public response_time_hours!: number;
  
  public profile_image?: string;
  public bio?: string;
  public languages?: string;
  
  public subscription_plan!: 'free' | 'premium' | 'business';
  public subscription_expires_at?: Date;
  
  public is_active!: boolean;
  public last_active_at?: Date;
  
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Helper methods
  public getLanguagesArray(): string[] {
    if (!this.languages) return [];
    try {
      return JSON.parse(this.languages);
    } catch {
      return [];
    }
  }

  public isPremium(): boolean {
    if (this.subscription_plan === 'free') return false;
    if (!this.subscription_expires_at) return false;
    return new Date(this.subscription_expires_at) > new Date();
  }
}

PropertyOwner.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: true
    },
    owner_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    owner_type: {
      type: DataTypes.ENUM('individual', 'company', 'agent'),
      defaultValue: 'individual'
    },
    company_name: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    phone: {
      type: DataTypes.STRING(15),
      allowNull: false
    },
    alternate_phone: {
      type: DataTypes.STRING(15),
      allowNull: true
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: ''
    },
    whatsapp_number: {
      type: DataTypes.STRING(15),
      allowNull: true
    },
    address_line1: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    address_line2: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    aadhar_number: {
      type: DataTypes.STRING(12),
      allowNull: true
    },
    pan_number: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    gst_number: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verification_status: {
      type: DataTypes.ENUM('pending', 'verified', 'rejected', 'expired'),
      defaultValue: 'pending'
    },
    verified_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    verification_notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    rating: {
      type: DataTypes.DECIMAL(2, 1),
      defaultValue: 0
    },
    total_reviews: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    total_properties: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    response_rate: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    response_time_hours: {
      type: DataTypes.INTEGER,
      defaultValue: 24
    },
    profile_image: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    languages: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    subscription_plan: {
      type: DataTypes.ENUM('free', 'premium', 'business'),
      defaultValue: 'free'
    },
    subscription_expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    last_active_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'property_owners',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['email'], unique: true },
      { fields: ['phone'] },
      { fields: ['city'] },
      { fields: ['verification_status'] },
      { fields: ['is_active'] }
    ]
  }
);

export default PropertyOwner;
