import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// Booking attributes
export interface BookingAttributes {
  id: string;
  bookingId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  counselorId: string;
  counselorName: string;
  counselorSpecialization: string;
  sessionType: 'video' | 'audio' | 'in_person';
  scheduledDate: Date;
  scheduledTime: string;
  duration: number; // in minutes
  amount: number;
  currency: string;
  status: 'upcoming' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled';
  notes?: string;
  meetingLink?: string;
  location?: string;
  cancellationReason?: string;
  rescheduledFrom?: string;
  completedAt?: Date;
  cancelledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookingCreationAttributes extends Optional<BookingAttributes, 'id' | 'bookingId' | 'currency' | 'notes' | 'meetingLink' | 'location' | 'cancellationReason' | 'rescheduledFrom' | 'completedAt' | 'cancelledAt' | 'createdAt' | 'updatedAt'> {}

export class Booking extends Model<BookingAttributes, BookingCreationAttributes> implements BookingAttributes {
  public id!: string;
  public bookingId!: string;
  public studentId!: string;
  public studentName!: string;
  public studentEmail!: string;
  public studentPhone!: string;
  public counselorId!: string;
  public counselorName!: string;
  public counselorSpecialization!: string;
  public sessionType!: 'video' | 'audio' | 'in_person';
  public scheduledDate!: Date;
  public scheduledTime!: string;
  public duration!: number;
  public amount!: number;
  public currency!: string;
  public status!: 'upcoming' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled';
  public notes?: string;
  public meetingLink?: string;
  public location?: string;
  public cancellationReason?: string;
  public rescheduledFrom?: string;
  public completedAt?: Date;
  public cancelledAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Booking.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    bookingId: {
      type: DataTypes.STRING(20),
      unique: true,
      allowNull: false,
      field: 'booking_id',
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'student_id',
    },
    studentName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'student_name',
    },
    studentEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'student_email',
    },
    studentPhone: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'student_phone',
    },
    counselorId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'counselor_id',
    },
    counselorName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'counselor_name',
    },
    counselorSpecialization: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'counselor_specialization',
    },
    sessionType: {
      type: DataTypes.ENUM('video', 'audio', 'in_person'),
      allowNull: false,
      defaultValue: 'video',
      field: 'session_type',
    },
    scheduledDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'scheduled_date',
    },
    scheduledTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
      field: 'scheduled_time',
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 60,
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'INR',
    },
    status: {
      type: DataTypes.ENUM('upcoming', 'completed', 'cancelled', 'no_show', 'rescheduled'),
      allowNull: false,
      defaultValue: 'upcoming',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    meetingLink: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'meeting_link',
    },
    location: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    cancellationReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'cancellation_reason',
    },
    rescheduledFrom: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'rescheduled_from',
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'completed_at',
    },
    cancelledAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'cancelled_at',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    tableName: 'bookings',
    underscored: true,
    timestamps: true,
  }
);

// Booking Feedback
export interface BookingFeedbackAttributes {
  id: string;
  bookingId: string;
  studentId: string;
  counselorId: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

export interface BookingFeedbackCreationAttributes extends Optional<BookingFeedbackAttributes, 'id' | 'comment' | 'createdAt'> {}

export class BookingFeedback extends Model<BookingFeedbackAttributes, BookingFeedbackCreationAttributes> implements BookingFeedbackAttributes {
  public id!: string;
  public bookingId!: string;
  public studentId!: string;
  public counselorId!: string;
  public rating!: number;
  public comment?: string;
  public readonly createdAt!: Date;
}

BookingFeedback.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    bookingId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'booking_id',
      references: {
        model: 'bookings',
        key: 'id',
      },
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'student_id',
    },
    counselorId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'counselor_id',
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5,
      },
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
  },
  {
    sequelize,
    tableName: 'booking_feedbacks',
    underscored: true,
    timestamps: true,
    updatedAt: false,
  }
);

// Associations
Booking.hasOne(BookingFeedback, { foreignKey: 'bookingId', as: 'feedback' });
BookingFeedback.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

export default Booking;
