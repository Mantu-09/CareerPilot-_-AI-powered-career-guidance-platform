import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// Transaction attributes for Financial Management
export interface TransactionAttributes {
  id: string;
  transactionId: string;
  type: 'payment' | 'refund' | 'payout' | 'subscription' | 'commission';
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  amount: number;
  currency: string;
  description: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  bookingId?: string;
  counselorId?: string;
  counselorName?: string;
  paymentMethod?: string;
  paymentGateway?: string;
  gatewayTransactionId?: string;
  metadata: Record<string, any>;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TransactionCreationAttributes extends Optional<TransactionAttributes, 'id' | 'transactionId' | 'currency' | 'userId' | 'userName' | 'userEmail' | 'bookingId' | 'counselorId' | 'counselorName' | 'paymentMethod' | 'paymentGateway' | 'gatewayTransactionId' | 'metadata' | 'processedAt' | 'createdAt' | 'updatedAt'> {}

export class Transaction extends Model<TransactionAttributes, TransactionCreationAttributes> implements TransactionAttributes {
  public id!: string;
  public transactionId!: string;
  public type!: 'payment' | 'refund' | 'payout' | 'subscription' | 'commission';
  public status!: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  public amount!: number;
  public currency!: string;
  public description!: string;
  public userId?: string;
  public userName?: string;
  public userEmail?: string;
  public bookingId?: string;
  public counselorId?: string;
  public counselorName?: string;
  public paymentMethod?: string;
  public paymentGateway?: string;
  public gatewayTransactionId?: string;
  public metadata!: Record<string, any>;
  public processedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Transaction.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    transactionId: {
      type: DataTypes.STRING(30),
      unique: true,
      allowNull: false,
      field: 'transaction_id',
    },
    type: {
      type: DataTypes.ENUM('payment', 'refund', 'payout', 'subscription', 'commission'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending',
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
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id',
    },
    userName: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'user_name',
    },
    userEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'user_email',
    },
    bookingId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'booking_id',
    },
    counselorId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'counselor_id',
    },
    counselorName: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'counselor_name',
    },
    paymentMethod: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'payment_method',
    },
    paymentGateway: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'payment_gateway',
    },
    gatewayTransactionId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'gateway_transaction_id',
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    processedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'processed_at',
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
    tableName: 'transactions',
    underscored: true,
    timestamps: true,
  }
);

// Payout model for counselor earnings
export interface PayoutAttributes {
  id: string;
  payoutId: string;
  counselorId: string;
  counselorName: string;
  counselorEmail: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  bankDetails: {
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
    accountHolderName?: string;
    upiId?: string;
  };
  transactionIds: string[];
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PayoutCreationAttributes extends Optional<PayoutAttributes, 'id' | 'payoutId' | 'currency' | 'processedAt' | 'createdAt' | 'updatedAt'> {}

export class Payout extends Model<PayoutAttributes, PayoutCreationAttributes> implements PayoutAttributes {
  public id!: string;
  public payoutId!: string;
  public counselorId!: string;
  public counselorName!: string;
  public counselorEmail!: string;
  public amount!: number;
  public currency!: string;
  public status!: 'pending' | 'processing' | 'completed' | 'failed';
  public bankDetails!: {
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
    accountHolderName?: string;
    upiId?: string;
  };
  public transactionIds!: string[];
  public processedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Payout.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    payoutId: {
      type: DataTypes.STRING(30),
      unique: true,
      allowNull: false,
      field: 'payout_id',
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
    counselorEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'counselor_email',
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
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    bankDetails: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
      field: 'bank_details',
    },
    transactionIds: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'transaction_ids',
    },
    processedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'processed_at',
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
    tableName: 'payouts',
    underscored: true,
    timestamps: true,
  }
);

export default Transaction;
