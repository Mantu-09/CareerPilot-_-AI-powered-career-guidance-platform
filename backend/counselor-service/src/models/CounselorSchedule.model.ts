import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface CounselorScheduleAttributes {
  id: string;
  counselorId: string;
  dayOfWeek: number;
  date?: Date;
  isRecurring: boolean;
  startTime: string;
  endTime: string;
  slotDuration: number;
  breakBetweenSlots: number;
  maxAppointments: number;
  currentAppointments: number;
  sessionTypes: string[];
  isAvailable: boolean;
  isBlocked: boolean;
  blockReason?: string;
  notes?: string;
  timezone: string;
  effectiveFrom?: Date;
  effectiveUntil?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface CounselorScheduleCreationAttributes extends Optional<CounselorScheduleAttributes, 'id' | 'currentAppointments' | 'isAvailable' | 'isBlocked'> {}

class CounselorSchedule extends Model<CounselorScheduleAttributes, CounselorScheduleCreationAttributes> implements CounselorScheduleAttributes {
  public id!: string;
  public counselorId!: string;
  public dayOfWeek!: number;
  public date?: Date;
  public isRecurring!: boolean;
  public startTime!: string;
  public endTime!: string;
  public slotDuration!: number;
  public breakBetweenSlots!: number;
  public maxAppointments!: number;
  public currentAppointments!: number;
  public sessionTypes!: string[];
  public isAvailable!: boolean;
  public isBlocked!: boolean;
  public blockReason?: string;
  public notes?: string;
  public timezone!: string;
  public effectiveFrom?: Date;
  public effectiveUntil?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CounselorSchedule.init(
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
    dayOfWeek: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
        max: 6,
      },
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    startTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    endTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    slotDuration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 60,
    },
    breakBetweenSlots: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 15,
    },
    maxAppointments: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 8,
    },
    currentAppointments: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    sessionTypes: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: ['video', 'audio', 'chat'],
    },
    isAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    isBlocked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    blockReason: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    timezone: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'UTC',
    },
    effectiveFrom: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    effectiveUntil: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'counselor_schedules',
    modelName: 'CounselorSchedule',
  }
);

export default CounselorSchedule;
