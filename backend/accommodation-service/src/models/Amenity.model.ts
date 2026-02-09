import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// ============================================
// Amenity Interfaces
// ============================================
export interface AmenityAttributes {
  id: number;
  name: string;
  display_name: string;
  icon?: string;
  category: 'basic' | 'comfort' | 'security' | 'food' | 'study' | 'entertainment' | 'parking' | 'other';
  description?: string;
  is_popular: boolean;
  display_order: number;
  is_active: boolean;
  created_at?: Date;
}

interface AmenityCreationAttributes extends Optional<AmenityAttributes, 
  'id' | 'is_popular' | 'display_order' | 'is_active'> {}

// ============================================
// Amenity Model
// ============================================
class Amenity extends Model<AmenityAttributes, AmenityCreationAttributes> implements AmenityAttributes {
  public id!: number;
  public name!: string;
  public display_name!: string;
  public icon?: string;
  public category!: 'basic' | 'comfort' | 'security' | 'food' | 'study' | 'entertainment' | 'parking' | 'other';
  public description?: string;
  public is_popular!: boolean;
  public display_order!: number;
  public is_active!: boolean;
  
  public readonly created_at!: Date;
}

Amenity.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    display_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    icon: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    category: {
      type: DataTypes.ENUM('basic', 'comfort', 'security', 'food', 'study', 'entertainment', 'parking', 'other'),
      defaultValue: 'basic'
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    is_popular: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    display_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'amenities',
    timestamps: false,
    underscored: true
  }
);

// ============================================
// Property Amenity Mapping
// ============================================
export interface PropertyAmenityAttributes {
  property_id: string;
  amenity_id: number;
  additional_info?: string;
  created_at?: Date;
}

class PropertyAmenity extends Model<PropertyAmenityAttributes> implements PropertyAmenityAttributes {
  public property_id!: string;
  public amenity_id!: number;
  public additional_info?: string;
  public readonly created_at!: Date;
}

PropertyAmenity.init(
  {
    property_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'properties',
        key: 'id'
      }
    },
    amenity_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'amenities',
        key: 'id'
      }
    },
    additional_info: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'property_amenities',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['property_id', 'amenity_id']
      }
    ]
  }
);

export { Amenity, PropertyAmenity };
export default Amenity;
