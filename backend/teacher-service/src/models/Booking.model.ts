import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Booking Attributes Interface
 */
interface BookingAttributes {
  id: string;
  user_id: string;
  teacher_id: string;
  booking_date: Date;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  mode: 'online' | 'offline';
  meeting_link?: string;
  location?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  amount?: number;
  payment_status: 'pending' | 'paid' | 'refunded';
  notes?: string;
  cancellation_reason?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface BookingCreationAttributes extends Optional<BookingAttributes, 
  'id' | 'meeting_link' | 'location' | 'status' | 'amount' | 'payment_status' | 'notes' | 'cancellation_reason' | 'created_at' | 'updated_at'> {}

/**
 * Booking Model
 */
class Booking extends Model<BookingAttributes, BookingCreationAttributes> implements BookingAttributes {
  public id!: string;
  public user_id!: string;
  public teacher_id!: string;
  public booking_date!: Date;
  public start_time!: string;
  public end_time!: string;
  public duration_minutes!: number;
  public mode!: 'online' | 'offline';
  public meeting_link?: string;
  public location?: string;
  public status!: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  public amount?: number;
  public payment_status!: 'pending' | 'paid' | 'refunded';
  public notes?: string;
  public cancellation_reason?: string;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  /**
   * Check if booking can be cancelled (24 hours before)
   */
  public canCancel(): boolean {
    const bookingDateTime = new Date(`${this.booking_date}T${this.start_time}`);
    const now = new Date();
    const hoursUntilBooking = (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntilBooking >= 24 && this.status !== 'cancelled' && this.status !== 'completed';
  }

  /**
   * Check if booking can be rescheduled
   */
  public canReschedule(): boolean {
    return this.status === 'pending' || this.status === 'confirmed';
  }
}

/**
 * Initialize Booking Model
 */
Booking.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    teacher_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    booking_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    start_time: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    end_time: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    duration_minutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    mode: {
      type: DataTypes.ENUM('online', 'offline'),
      allowNull: false,
    },
    meeting_link: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: 'For online sessions',
    },
    location: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'For offline sessions',
    },
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'completed', 'cancelled', 'no_show'),
      allowNull: false,
      defaultValue: 'pending',
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    payment_status: {
      type: DataTypes.ENUM('pending', 'paid', 'refunded'),
      allowNull: false,
      defaultValue: 'pending',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    cancellation_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Booking',
    tableName: 'bookings',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['user_id'],
      },
      {
        fields: ['teacher_id'],
      },
      {
        fields: ['booking_date'],
      },
      {
        fields: ['status'],
      },
    ],
  }
);

export default Booking;
