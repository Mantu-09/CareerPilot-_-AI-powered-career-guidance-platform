import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// ============================================
// Property Image Interface
// ============================================
export interface PropertyImageAttributes {
  id: string;
  property_id: string;
  image_url: string;
  thumbnail_url?: string;
  image_type: 'exterior' | 'room' | 'bathroom' | 'kitchen' | 'common_area' | 'entrance' | 'terrace' | 'other';
  caption?: string;
  is_primary: boolean;
  display_order: number;
  file_size?: number;
  dimensions?: string;
  uploaded_at?: Date;
  created_at?: Date;
}

interface PropertyImageCreationAttributes extends Optional<PropertyImageAttributes, 
  'id' | 'image_type' | 'is_primary' | 'display_order'> {}

// ============================================
// Property Image Model
// ============================================
class PropertyImage extends Model<PropertyImageAttributes, PropertyImageCreationAttributes> 
  implements PropertyImageAttributes {
  
  public id!: string;
  public property_id!: string;
  public image_url!: string;
  public thumbnail_url?: string;
  public image_type!: 'exterior' | 'room' | 'bathroom' | 'kitchen' | 'common_area' | 'entrance' | 'terrace' | 'other';
  public caption?: string;
  public is_primary!: boolean;
  public display_order!: number;
  public file_size?: number;
  public dimensions?: string;
  public uploaded_at?: Date;
  
  public readonly created_at!: Date;
}

PropertyImage.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    property_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'properties',
        key: 'id'
      }
    },
    image_url: {
      type: DataTypes.STRING(500),
      allowNull: false
    },
    thumbnail_url: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    image_type: {
      type: DataTypes.ENUM('exterior', 'room', 'bathroom', 'kitchen', 'common_area', 'entrance', 'terrace', 'other'),
      defaultValue: 'room'
    },
    caption: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    is_primary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    display_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    file_size: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    dimensions: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    uploaded_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'property_images',
    timestamps: false,
    underscored: true,
    indexes: [
      { fields: ['property_id'] },
      { fields: ['is_primary'] }
    ]
  }
);

export default PropertyImage;
