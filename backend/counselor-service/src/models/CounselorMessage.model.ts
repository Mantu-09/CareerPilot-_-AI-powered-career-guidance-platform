import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface CounselorMessageAttributes {
  id: string;
  counselorId: string;
  senderId: string;
  senderType: 'counselor' | 'client' | 'system';
  receiverId: string;
  receiverType: 'counselor' | 'client';
  conversationId: string;
  parentMessageId?: string;
  type: 'text' | 'image' | 'file' | 'audio' | 'video' | 'appointment' | 'system';
  subject?: string;
  content: string;
  attachments?: object[];
  metadata?: object;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  sentAt: Date;
  deliveredAt?: Date;
  readAt?: Date;
  isEncrypted: boolean;
  isUrgent: boolean;
  isArchived: boolean;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: string;
  expiresAt?: Date;
  reactions?: object[];
  editedAt?: Date;
  editHistory?: object[];
  createdAt?: Date;
  updatedAt?: Date;
}

interface CounselorMessageCreationAttributes extends Optional<CounselorMessageAttributes, 'id' | 'status' | 'isEncrypted' | 'isUrgent' | 'isArchived' | 'isDeleted'> {}

class CounselorMessage extends Model<CounselorMessageAttributes, CounselorMessageCreationAttributes> implements CounselorMessageAttributes {
  public id!: string;
  public counselorId!: string;
  public senderId!: string;
  public senderType!: 'counselor' | 'client' | 'system';
  public receiverId!: string;
  public receiverType!: 'counselor' | 'client';
  public conversationId!: string;
  public parentMessageId?: string;
  public type!: 'text' | 'image' | 'file' | 'audio' | 'video' | 'appointment' | 'system';
  public subject?: string;
  public content!: string;
  public attachments?: object[];
  public metadata?: object;
  public status!: 'sent' | 'delivered' | 'read' | 'failed';
  public sentAt!: Date;
  public deliveredAt?: Date;
  public readAt?: Date;
  public isEncrypted!: boolean;
  public isUrgent!: boolean;
  public isArchived!: boolean;
  public isDeleted!: boolean;
  public deletedAt?: Date;
  public deletedBy?: string;
  public expiresAt?: Date;
  public reactions?: object[];
  public editedAt?: Date;
  public editHistory?: object[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CounselorMessage.init(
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
    senderId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    senderType: {
      type: DataTypes.ENUM('counselor', 'client', 'system'),
      allowNull: false,
    },
    receiverId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    receiverType: {
      type: DataTypes.ENUM('counselor', 'client'),
      allowNull: false,
    },
    conversationId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    parentMessageId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('text', 'image', 'file', 'audio', 'video', 'appointment', 'system'),
      allowNull: false,
      defaultValue: 'text',
    },
    subject: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('sent', 'delivered', 'read', 'failed'),
      allowNull: false,
      defaultValue: 'sent',
    },
    sentAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    deliveredAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    readAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    isEncrypted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    isUrgent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isArchived: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    deletedBy: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reactions: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    editedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    editHistory: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'counselor_messages',
    modelName: 'CounselorMessage',
  }
);

export default CounselorMessage;
