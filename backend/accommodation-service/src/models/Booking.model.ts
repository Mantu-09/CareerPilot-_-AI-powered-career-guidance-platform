import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// ============================================
// Booking Interface
// ============================================
export interface BookingAttributes {
  id: string;
  booking_number: string;
  property_id: string;
  room_id?: string;
  student_id: string;
  
  // Booking Details
  check_in_date: Date;
  check_out_date?: Date;
  occupancy_type?: 'single' | 'sharing_2' | 'sharing_3' | 'sharing_4' | 'dormitory';
  
  // Pricing
  monthly_rent: number;
  security_deposit: number;
  total_amount?: number;
  
  // Payment
  payment_status: 'pending' | 'paid' | 'refunded' | 'failed';
  payment_method?: string;
  payment_reference?: string;
  paid_amount: number;
  
  // Status
  booking_status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'rejected';
  confirmation_code?: string;
  
  // Cancellation
  cancelled_at?: Date;
  cancellation_reason?: string;
  refund_amount?: number;
  refund_status?: string;
  
  // Agreement
  agreement_signed: boolean;
  agreement_signed_at?: Date;
  agreement_document_url?: string;
  
  // Notes
  student_notes?: string;
  owner_notes?: string;
  
  created_at?: Date;
  updated_at?: Date;
}

interface BookingCreationAttributes extends Optional<BookingAttributes, 
  'id' | 'booking_number' | 'security_deposit' | 'payment_status' | 'paid_amount' | 
  'booking_status' | 'agreement_signed'> {}

// ============================================
// Booking Model
// ============================================
class Booking extends Model<BookingAttributes, BookingCreationAttributes> 
  implements BookingAttributes {
  
  public id!: string;
  public booking_number!: string;
  public property_id!: string;
  public room_id?: string;
  public student_id!: string;
  
  public check_in_date!: Date;
  public check_out_date?: Date;
  public occupancy_type?: 'single' | 'sharing_2' | 'sharing_3' | 'sharing_4' | 'dormitory';
  
  public monthly_rent!: number;
  public security_deposit!: number;
  public total_amount?: number;
  
  public payment_status!: 'pending' | 'paid' | 'refunded' | 'failed';
  public payment_method?: string;
  public payment_reference?: string;
  public paid_amount!: number;
  
  public booking_status!: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'rejected';
  public confirmation_code?: string;
  
  public cancelled_at?: Date;
  public cancellation_reason?: string;
  public refund_amount?: number;
  public refund_status?: string;
  
  public agreement_signed!: boolean;
  public agreement_signed_at?: Date;
  public agreement_document_url?: string;
  
  public student_notes?: string;
  public owner_notes?: string;
  
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Helper to generate booking number
  static generateBookingNumber(): string {
    const prefix = 'BK';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  }
}

Booking.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    booking_number: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    property_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'properties',
        key: 'id'
      }
    },
    room_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'property_rooms',
        key: 'id'
      }
    },
    student_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    check_in_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    check_out_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    occupancy_type: {
      type: DataTypes.ENUM('single', 'sharing_2', 'sharing_3', 'sharing_4', 'dormitory'),
      allowNull: true
    },
    monthly_rent: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    security_deposit: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    payment_status: {
      type: DataTypes.ENUM('pending', 'paid', 'refunded', 'failed'),
      defaultValue: 'pending'
    },
    payment_method: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    payment_reference: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    paid_amount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    booking_status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'active', 'completed', 'cancelled', 'rejected'),
      defaultValue: 'pending'
    },
    confirmation_code: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    cancelled_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    cancellation_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    refund_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    refund_status: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    agreement_signed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    agreement_signed_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    agreement_document_url: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    student_notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    owner_notes: {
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
    tableName: 'accommodation_bookings',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: (booking: Booking) => {
        if (!booking.booking_number) {
          booking.booking_number = Booking.generateBookingNumber();
        }
      }
    },
    indexes: [
      { fields: ['booking_number'], unique: true },
      { fields: ['property_id'] },
      { fields: ['student_id'] },
      { fields: ['booking_status'] },
      { fields: ['payment_status'] }
    ]
  }
);

export default Booking;
