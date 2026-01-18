import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface CounselorEarningAttributes {
  id: string;
  counselorId: string;
  appointmentId?: string;
  clientId?: string;
  type: 'session' | 'consultation' | 'assessment' | 'package' | 'subscription' | 'refund' | 'bonus' | 'adjustment';
  description: string;
  grossAmount: number;
  platformFee: number;
  processingFee: number;
  tax: number;
  netAmount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  paymentMethod?: string;
  paymentId?: string;
  transactionId?: string;
  invoiceNumber?: string;
  invoiceUrl?: string;
  paidAt?: Date;
  withdrawnAt?: Date;
  withdrawalMethod?: string;
  withdrawalAccount?: string;
  periodStart?: Date;
  periodEnd?: Date;
  notes?: string;
  metadata?: object;
  createdAt?: Date;
  updatedAt?: Date;
}

interface CounselorEarningCreationAttributes extends Optional<CounselorEarningAttributes, 'id' | 'platformFee' | 'processingFee' | 'tax' | 'status'> {}

class CounselorEarning extends Model<CounselorEarningAttributes, CounselorEarningCreationAttributes> implements CounselorEarningAttributes {
  public id!: string;
  public counselorId!: string;
  public appointmentId?: string;
  public clientId?: string;
  public type!: 'session' | 'consultation' | 'assessment' | 'package' | 'subscription' | 'refund' | 'bonus' | 'adjustment';
  public description!: string;
  public grossAmount!: number;
  public platformFee!: number;
  public processingFee!: number;
  public tax!: number;
  public netAmount!: number;
  public currency!: string;
  public status!: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  public paymentMethod?: string;
  public paymentId?: string;
  public transactionId?: string;
  public invoiceNumber?: string;
  public invoiceUrl?: string;
  public paidAt?: Date;
  public withdrawnAt?: Date;
  public withdrawalMethod?: string;
  public withdrawalAccount?: string;
  public periodStart?: Date;
  public periodEnd?: Date;
  public notes?: string;
  public metadata?: object;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CounselorEarning.init(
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
    appointmentId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    clientId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('session', 'consultation', 'assessment', 'package', 'subscription', 'refund', 'bonus', 'adjustment'),
      allowNull: false,
      defaultValue: 'session',
    },
    description: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    grossAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    platformFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    processingFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    tax: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    netAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'INR',
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'refunded'),
      allowNull: false,
      defaultValue: 'pending',
    },
    paymentMethod: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    paymentId: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    transactionId: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    invoiceNumber: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    invoiceUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    withdrawnAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    withdrawalMethod: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    withdrawalAccount: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    periodStart: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    periodEnd: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'counselor_earnings',
    modelName: 'CounselorEarning',
  }
);

export default CounselorEarning;
