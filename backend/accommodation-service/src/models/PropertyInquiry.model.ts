import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// ============================================
// Property Inquiry Interface
// ============================================
export interface PropertyInquiryAttributes {
  id: string;
  property_id: string;
  student_id?: string;
  
  // Guest Info
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
  
  inquiry_type: 'visit_request' | 'booking' | 'information' | 'callback';
  
  // Visit Details
  preferred_visit_date?: Date;
  preferred_time_slot?: string;
  
  // Message
  message: string;
  
  // Response
  status: 'pending' | 'responded' | 'scheduled' | 'completed' | 'cancelled';
  owner_response?: string;
  responded_at?: Date;
  scheduled_visit_datetime?: Date;
  
  // Tracking
  source: string;
  utm_source?: string;
  
  // Follow-up
  follow_up_required: boolean;
  follow_up_date?: Date;
  follow_up_notes?: string;
  
  created_at?: Date;
  updated_at?: Date;
}

interface PropertyInquiryCreationAttributes extends Optional<PropertyInquiryAttributes, 
  'id' | 'inquiry_type' | 'status' | 'source' | 'follow_up_required'> {}

// ============================================
// Property Inquiry Model
// ============================================
class PropertyInquiry extends Model<PropertyInquiryAttributes, PropertyInquiryCreationAttributes> 
  implements PropertyInquiryAttributes {
  
  public id!: string;
  public property_id!: string;
  public student_id?: string;
  
  public guest_name?: string;
  public guest_email?: string;
  public guest_phone?: string;
  
  public inquiry_type!: 'visit_request' | 'booking' | 'information' | 'callback';
  
  public preferred_visit_date?: Date;
  public preferred_time_slot?: string;
  
  public message!: string;
  
  public status!: 'pending' | 'responded' | 'scheduled' | 'completed' | 'cancelled';
  public owner_response?: string;
  public responded_at?: Date;
  public scheduled_visit_datetime?: Date;
  
  public source!: string;
  public utm_source?: string;
  
  public follow_up_required!: boolean;
  public follow_up_date?: Date;
  public follow_up_notes?: string;
  
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

PropertyInquiry.init(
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
    student_id: {
      type: DataTypes.UUID,
      allowNull: true
    },
    guest_name: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    guest_email: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    guest_phone: {
      type: DataTypes.STRING(15),
      allowNull: true
    },
    inquiry_type: {
      type: DataTypes.ENUM('visit_request', 'booking', 'information', 'callback'),
      defaultValue: 'information'
    },
    preferred_visit_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    preferred_time_slot: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'responded', 'scheduled', 'completed', 'cancelled'),
      defaultValue: 'pending'
    },
    owner_response: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    responded_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    scheduled_visit_datetime: {
      type: DataTypes.DATE,
      allowNull: true
    },
    source: {
      type: DataTypes.STRING(50),
      defaultValue: 'website'
    },
    utm_source: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    follow_up_required: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    follow_up_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    follow_up_notes: {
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
    tableName: 'property_inquiries',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['property_id'] },
      { fields: ['student_id'] },
      { fields: ['status'] }
    ]
  }
);

export default PropertyInquiry;
