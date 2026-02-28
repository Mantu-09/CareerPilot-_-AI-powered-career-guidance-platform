import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface AppointmentAttributes {
  id: string;
  counselorId: string;
  clientId: string;
  clientUserId: string;
  title: string;
  description?: string;
  type: 'initial_consultation' | 'follow_up' | 'assessment' | 'crisis' | 'regular' | 'group';
  sessionType: 'video' | 'audio' | 'chat' | 'in_person';
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  scheduledDate: Date;
  startTime: string;
  endTime: string;
  duration: number;
  timezone: string;
  meetingLink?: string;
  meetingId?: string;
  meetingPassword?: string;
  location?: string;
  reminderSent: boolean;
  reminderTime?: Date;
  confirmedAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  cancelledAt?: Date;
  cancelReason?: string;
  cancelledBy?: string;
  rescheduledFrom?: string;
  rescheduledTo?: string;
  notes?: string;
  clientNotes?: string;
  counselorNotes?: string;
  outcomes?: string[];
  actionItems?: string[];
  followUpRequired: boolean;
  followUpDate?: Date;
  fee: number;
  discountApplied: number;
  finalFee: number;
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'waived';
  paymentId?: string;
  rating?: number;
  feedback?: string;
  attachments?: string[];
  tags: string[];
  isRecurring: boolean;
  recurringPattern?: object;
  parentAppointmentId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface AppointmentCreationAttributes extends Optional<AppointmentAttributes, 'id' | 'reminderSent' | 'followUpRequired' | 'discountApplied' | 'paymentStatus' | 'tags' | 'isRecurring'> {}

class Appointment extends Model<AppointmentAttributes, AppointmentCreationAttributes> implements AppointmentAttributes {
  public id!: string;
  public counselorId!: string;
  public clientId!: string;
  public clientUserId!: string;
  public title!: string;
  public description?: string;
  public type!: 'initial_consultation' | 'follow_up' | 'assessment' | 'crisis' | 'regular' | 'group';
  public sessionType!: 'video' | 'audio' | 'chat' | 'in_person';
  public status!: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled';
  public priority!: 'low' | 'medium' | 'high' | 'urgent';
  public scheduledDate!: Date;
  public startTime!: string;
  public endTime!: string;
  public duration!: number;
  public timezone!: string;
  public meetingLink?: string;
  public meetingId?: string;
  public meetingPassword?: string;
  public location?: string;
  public reminderSent!: boolean;
  public reminderTime?: Date;
  public confirmedAt?: Date;
  public startedAt?: Date;
  public completedAt?: Date;
  public cancelledAt?: Date;
  public cancelReason?: string;
  public cancelledBy?: string;
  public rescheduledFrom?: string;
  public rescheduledTo?: string;
  public notes?: string;
  public clientNotes?: string;
  public counselorNotes?: string;
  public outcomes?: string[];
  public actionItems?: string[];
  public followUpRequired!: boolean;
  public followUpDate?: Date;
  public fee!: number;
  public discountApplied!: number;
  public finalFee!: number;
  public paymentStatus!: 'pending' | 'paid' | 'refunded' | 'waived';
  public paymentId?: string;
  public rating?: number;
  public feedback?: string;
  public attachments?: string[];
  public tags!: string[];
  public isRecurring!: boolean;
  public recurringPattern?: object;
  public parentAppointmentId?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Appointment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    counselorId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    clientId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    clientUserId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('initial_consultation', 'follow_up', 'assessment', 'crisis', 'regular', 'group'),
      allowNull: false,
      defaultValue: 'regular',
    },
    sessionType: {
      type: DataTypes.ENUM('video', 'audio', 'chat', 'in_person'),
      allowNull: false,
      defaultValue: 'video',
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show', 'rescheduled'),
      allowNull: false,
      defaultValue: 'scheduled',
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'medium',
    },
    scheduledDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    startTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    endTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 60,
    },
    timezone: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'UTC',
    },
    meetingLink: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    meetingId: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    meetingPassword: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    location: {
      type: DataTypes.STRING(300),
      allowNull: true,
    },
    reminderSent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    reminderTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    confirmedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    cancelledAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    cancelReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    cancelledBy: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    rescheduledFrom: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    rescheduledTo: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    clientNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    counselorNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    outcomes: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    actionItems: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    followUpRequired: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    followUpDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    fee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    discountApplied: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    finalFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    paymentStatus: {
      type: DataTypes.ENUM('pending', 'paid', 'refunded', 'waived'),
      allowNull: false,
      defaultValue: 'pending',
    },
    paymentId: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    recurringPattern: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    parentAppointmentId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'appointments',
    modelName: 'Appointment',
    underscored: true,
  }
);

export default Appointment;
