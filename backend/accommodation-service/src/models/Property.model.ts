import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import slugify from 'slugify';

// ============================================
// Property Interfaces
// ============================================
export interface PropertyAttributes {
  id: string;
  owner_id: string;
  
  // Basic Info
  property_name: string;
  property_slug?: string;
  property_type: 'pg' | 'hostel' | 'flat' | 'room' | 'shared_room' | 'apartment';
  gender_preference: 'male' | 'female' | 'coed';
  description?: string;
  highlights?: string;
  
  // Location
  address_line1: string;
  address_line2?: string;
  landmark?: string;
  locality?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  google_maps_link?: string;
  
  // Nearby Places
  nearby_colleges?: string;
  nearby_metro?: string;
  
  // Room Types (JSON string)
  room_types?: string;
  metro_distance_km?: number;
  nearby_bus_stand?: string;
  bus_distance_km?: number;
  nearby_railway?: string;
  railway_distance_km?: number;
  nearby_market?: string;
  nearby_hospital?: string;
  
  // Pricing
  min_rent: number;
  max_rent: number;
  security_deposit: number;
  security_deposit_months: number;
  maintenance_charges: number;
  electricity_charges: 'included' | 'extra' | 'fixed';
  water_charges: 'included' | 'extra';
  notice_period_days: number;
  lock_in_period_months: number;
  
  // Capacity
  total_rooms: number;
  available_rooms: number;
  total_beds: number;
  available_beds: number;
  total_floors: number;
  
  // Timings
  gate_closing_time?: string;
  visitor_allowed: boolean;
  visitor_timing?: string;
  opposite_gender_allowed: boolean;
  
  // Food
  food_available: boolean;
  food_type: 'veg' | 'non_veg' | 'both' | 'jain';
  meals_provided?: string;
  food_charges: number;
  food_optional: boolean;
  
  // Status
  status: 'active' | 'inactive' | 'under_review' | 'suspended' | 'draft';
  is_featured: boolean;
  is_verified: boolean;
  verified_at?: Date;
  
  // Analytics
  views_count: number;
  inquiries_count: number;
  bookings_count: number;
  wishlist_count: number;
  
  // SEO
  meta_title?: string;
  meta_description?: string;
  
  // Dates
  available_from?: Date;
  listed_at?: Date;
  last_updated_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface PropertyCreationAttributes extends Optional<PropertyAttributes, 
  'id' | 'property_slug' | 'country' | 'security_deposit' | 'security_deposit_months' | 
  'maintenance_charges' | 'electricity_charges' | 'water_charges' | 'notice_period_days' |
  'lock_in_period_months' | 'total_rooms' | 'available_rooms' | 'total_beds' | 'available_beds' |
  'total_floors' | 'visitor_allowed' | 'opposite_gender_allowed' | 'food_available' |
  'food_type' | 'food_charges' | 'food_optional' | 'status' | 'is_featured' | 'is_verified' |
  'views_count' | 'inquiries_count' | 'bookings_count' | 'wishlist_count'> {}

// ============================================
// Property Model
// ============================================
class Property extends Model<PropertyAttributes, PropertyCreationAttributes> 
  implements PropertyAttributes {
  
  public id!: string;
  public owner_id!: string;
  
  public property_name!: string;
  public property_slug?: string;
  public property_type!: 'pg' | 'hostel' | 'flat' | 'room' | 'shared_room' | 'apartment';
  public gender_preference!: 'male' | 'female' | 'coed';
  public description?: string;
  public highlights?: string;
  
  public address_line1!: string;
  public address_line2?: string;
  public landmark?: string;
  public locality?: string;
  public city!: string;
  public state!: string;
  public pincode!: string;
  public country!: string;
  public latitude?: number;
  public longitude?: number;
  public google_maps_link?: string;
  
  public nearby_colleges?: string;
  public nearby_metro?: string;
  public metro_distance_km?: number;
  public room_types?: string;
  public nearby_bus_stand?: string;
  public bus_distance_km?: number;
  public nearby_railway?: string;
  public railway_distance_km?: number;
  public nearby_market?: string;
  public nearby_hospital?: string;
  
  public min_rent!: number;
  public max_rent!: number;
  public security_deposit!: number;
  public security_deposit_months!: number;
  public maintenance_charges!: number;
  public electricity_charges!: 'included' | 'extra' | 'fixed';
  public water_charges!: 'included' | 'extra';
  public notice_period_days!: number;
  public lock_in_period_months!: number;
  
  public total_rooms!: number;
  public available_rooms!: number;
  public total_beds!: number;
  public available_beds!: number;
  public total_floors!: number;
  
  public gate_closing_time?: string;
  public visitor_allowed!: boolean;
  public visitor_timing?: string;
  public opposite_gender_allowed!: boolean;
  
  public food_available!: boolean;
  public food_type!: 'veg' | 'non_veg' | 'both' | 'jain';
  public meals_provided?: string;
  public food_charges!: number;
  public food_optional!: boolean;
  
  public status!: 'active' | 'inactive' | 'under_review' | 'suspended' | 'draft';
  public is_featured!: boolean;
  public is_verified!: boolean;
  public verified_at?: Date;
  
  public views_count!: number;
  public inquiries_count!: number;
  public bookings_count!: number;
  public wishlist_count!: number;
  
  public meta_title?: string;
  public meta_description?: string;
  
  public available_from?: Date;
  public listed_at?: Date;
  public last_updated_at?: Date;
  
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Helper methods
  public getHighlightsArray(): string[] {
    if (!this.highlights) return [];
    try {
      return JSON.parse(this.highlights);
    } catch {
      return [];
    }
  }

  public getNearbyColleges(): Array<{ college_id: string; name: string; distance_km: number }> {
    if (!this.nearby_colleges) return [];
    try {
      return JSON.parse(this.nearby_colleges);
    } catch {
      return [];
    }
  }

  public getRoomTypes(): {
    single?: { total: number; available: number; rent: number };
    doubleShare?: { total: number; available: number; rent: number };
    tripleShare?: { total: number; available: number; rent: number };
    fourShare?: { total: number; available: number; rent: number };
    dormitory?: { total: number; available: number; rent: number; bedsPerRoom: number };
  } {
    if (!this.room_types) return {};
    try {
      return JSON.parse(this.room_types);
    } catch {
      return {};
    }
  }

  public getMealsProvided(): { breakfast: boolean; lunch: boolean; dinner: boolean } {
    if (!this.meals_provided) return { breakfast: false, lunch: false, dinner: false };
    try {
      return JSON.parse(this.meals_provided);
    } catch {
      return { breakfast: false, lunch: false, dinner: false };
    }
  }

  public getFullAddress(): string {
    const parts = [
      this.address_line1,
      this.address_line2,
      this.landmark ? `Near ${this.landmark}` : null,
      this.locality,
      this.city,
      this.state,
      this.pincode
    ].filter(Boolean);
    return parts.join(', ');
  }

  public getPriceRange(): string {
    if (this.min_rent === this.max_rent) {
      return `₹${this.min_rent.toLocaleString('en-IN')}`;
    }
    return `₹${this.min_rent.toLocaleString('en-IN')} - ₹${this.max_rent.toLocaleString('en-IN')}`;
  }
}

Property.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    owner_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'property_owners',
        key: 'id'
      }
    },
    property_name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    property_slug: {
      type: DataTypes.STRING(250),
      allowNull: true,
      unique: true
    },
    property_type: {
      type: DataTypes.ENUM('pg', 'hostel', 'flat', 'room', 'shared_room', 'apartment'),
      defaultValue: 'pg'
    },
    gender_preference: {
      type: DataTypes.ENUM('male', 'female', 'coed'),
      defaultValue: 'coed'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    highlights: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    address_line1: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    address_line2: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    landmark: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    locality: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: false
    },
    country: {
      type: DataTypes.STRING(100),
      defaultValue: 'India'
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true
    },
    google_maps_link: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    nearby_colleges: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    room_types: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON object with single, doubleShare, tripleShare, fourShare, dormitory room types'
    },
    nearby_metro: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    metro_distance_km: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },
    nearby_bus_stand: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    bus_distance_km: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },
    nearby_railway: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    railway_distance_km: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },
    nearby_market: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    nearby_hospital: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    min_rent: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    max_rent: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    security_deposit: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    security_deposit_months: {
      type: DataTypes.INTEGER,
      defaultValue: 2
    },
    maintenance_charges: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    electricity_charges: {
      type: DataTypes.ENUM('included', 'extra', 'fixed'),
      defaultValue: 'extra'
    },
    water_charges: {
      type: DataTypes.ENUM('included', 'extra'),
      defaultValue: 'included'
    },
    notice_period_days: {
      type: DataTypes.INTEGER,
      defaultValue: 30
    },
    lock_in_period_months: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    total_rooms: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    available_rooms: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    total_beds: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    available_beds: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    total_floors: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    gate_closing_time: {
      type: DataTypes.TIME,
      allowNull: true
    },
    visitor_allowed: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    visitor_timing: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    opposite_gender_allowed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    food_available: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    food_type: {
      type: DataTypes.ENUM('veg', 'non_veg', 'both', 'jain'),
      defaultValue: 'veg'
    },
    meals_provided: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    food_charges: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    food_optional: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'under_review', 'suspended', 'draft'),
      defaultValue: 'draft'
    },
    is_featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verified_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    views_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    inquiries_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    bookings_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    wishlist_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    meta_title: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    meta_description: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    available_from: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW
    },
    listed_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    last_updated_at: {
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
    tableName: 'properties',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: async (property: Property) => {
        // Generate slug
        const baseSlug = slugify(`${property.property_name}-${property.locality || property.city}`, {
          lower: true,
          strict: true
        });
        property.property_slug = `${baseSlug}-${Date.now().toString(36)}`;
      },
      beforeUpdate: (property: Property) => {
        property.last_updated_at = new Date();
      }
    },
    indexes: [
      { fields: ['owner_id'] },
      { fields: ['property_slug'], unique: true },
      { fields: ['city'] },
      { fields: ['state'] },
      { fields: ['locality'] },
      { fields: ['pincode'] },
      { fields: ['property_type'] },
      { fields: ['gender_preference'] },
      { fields: ['status'] },
      { fields: ['min_rent', 'max_rent'] },
      { fields: ['is_featured'] },
      { fields: ['is_verified'] }
    ]
  }
);

export default Property;
