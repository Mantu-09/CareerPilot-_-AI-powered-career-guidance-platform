import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export type NotePaymentStatus = 'pending' | 'paid' | 'expired' | 'failed';

export interface NotePurchaseAttributes {
  id: string;
  userId: string;
  noteId: string;
  amount: number;               // paise at purchase time
  razorpayQrCodeId?: string;    // Razorpay QR Code ID
  razorpayPaymentId?: string;   // Razorpay Payment ID (set on webhook confirm)
  paymentStatus: NotePaymentStatus;
  purchasedAt?: Date;
}

interface NotePurchaseCreationAttributes
  extends Optional<NotePurchaseAttributes,
    'id' | 'razorpayQrCodeId' | 'razorpayPaymentId' | 'purchasedAt'> {}

export class NotePurchase
  extends Model<NotePurchaseAttributes, NotePurchaseCreationAttributes>
  implements NotePurchaseAttributes {
  public id!: string;
  public userId!: string;
  public noteId!: string;
  public amount!: number;
  public razorpayQrCodeId?: string;
  public razorpayPaymentId?: string;
  public paymentStatus!: NotePaymentStatus;
  public readonly purchasedAt!: Date;
}

NotePurchase.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    noteId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'note_id',
      references: { model: 'notes', key: 'id' },
    },
    amount: { type: DataTypes.INTEGER, allowNull: false },
    razorpayQrCodeId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'razorpay_qr_code_id',
    },
    razorpayPaymentId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'razorpay_payment_id',
    },
    paymentStatus: {
      type: DataTypes.ENUM('pending', 'paid', 'expired', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
      field: 'payment_status',
    },
    purchasedAt: {
      type: DataTypes.DATE,
      field: 'purchased_at',
    },
  },
  {
    sequelize,
    tableName: 'note_purchases',
    timestamps: false,
  }
);

export default NotePurchase;
