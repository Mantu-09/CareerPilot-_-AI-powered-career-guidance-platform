import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// ============================================
// Room Interfaces
// ============================================
export interface RoomAttributes {
  id: string;
  property_id: string;
  room_number?: string;
  room_name?: string;
  floor_number: number;
  room_type: 'single' | 'sharing_2' | 'sharing_3' | 'sharing_4' | 'dormitory';
  total_beds: number;
  available_beds: number;
  room_size_sqft?: number;
  rent_per_bed: number;
  rent_per_room?: number;
  is_attached_bathroom: boolean;
  is_balcony: boolean;
  is_ac: boolean;
  is_furnished: boolean;
  furnishing_details?: string;
  is_available: boolean;
  available_from?: Date;
  images?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface RoomCreationAttributes extends Optional<RoomAttributes, 
  'id' | 'floor_number' | 'total_beds' | 'available_beds' | 'is_attached_bathroom' | 
  'is_balcony' | 'is_ac' | 'is_furnished' | 'is_available'> {}

// ============================================
// Room Model
// ============================================
class Room extends Model<RoomAttributes, RoomCreationAttributes> implements RoomAttributes {
  public id!: string;
  public property_id!: string;
  public room_number?: string;
  public room_name?: string;
  public floor_number!: number;
  public room_type!: 'single' | 'sharing_2' | 'sharing_3' | 'sharing_4' | 'dormitory';
  public total_beds!: number;
  public available_beds!: number;
  public room_size_sqft?: number;
  public rent_per_bed!: number;
  public rent_per_room?: number;
  public is_attached_bathroom!: boolean;
  public is_balcony!: boolean;
  public is_ac!: boolean;
  public is_furnished!: boolean;
  public furnishing_details?: string;
  public is_available!: boolean;
  public available_from?: Date;
  public images?: string;
  
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Helper methods
  public getImagesArray(): string[] {
    if (!this.images) return [];
    try {
      return JSON.parse(this.images);
    } catch {
      return [];
    }
  }

  public getFurnishingDetails(): string[] {
    if (!this.furnishing_details) return [];
    try {
      return JSON.parse(this.furnishing_details);
    } catch {
      return [];
    }
  }

  public getSharingLabel(): string {
    const labels: Record<string, string> = {
      'single': 'Single Occupancy',
      'sharing_2': '2 Sharing',
      'sharing_3': '3 Sharing',
      'sharing_4': '4 Sharing',
      'dormitory': 'Dormitory'
    };
    return labels[this.room_type] || this.room_type;
  }
}

Room.init(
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
    room_number: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    room_name: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    floor_number: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    room_type: {
      type: DataTypes.ENUM('single', 'sharing_2', 'sharing_3', 'sharing_4', 'dormitory'),
      defaultValue: 'single'
    },
    total_beds: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    available_beds: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    room_size_sqft: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    rent_per_bed: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    rent_per_room: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    is_attached_bathroom: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_balcony: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_ac: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_furnished: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    furnishing_details: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    is_available: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    available_from: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW
    },
    images: {
      type: DataTypes.TEXT,
      allowNull: true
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
    tableName: 'property_rooms',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['property_id'] },
      { fields: ['is_available'] },
      { fields: ['room_type'] },
      { fields: ['rent_per_bed'] }
    ]
  }
);

export default Room;
