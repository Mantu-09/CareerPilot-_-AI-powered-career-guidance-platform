import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// Ticket attributes
export interface SupportTicketAttributes {
  id: string;
  ticketNumber: string;
  userId: string;
  userEmail: string;
  userName: string;
  subject: string;
  description: string;
  category: 'technical' | 'billing' | 'general' | 'feedback' | 'bug' | 'feature_request';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
  assigneeId?: string;
  assigneeName?: string;
  tags: string[];
  resolvedAt?: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SupportTicketCreationAttributes extends Optional<SupportTicketAttributes, 'id' | 'ticketNumber' | 'tags' | 'assigneeId' | 'assigneeName' | 'resolvedAt' | 'closedAt' | 'createdAt' | 'updatedAt'> {}

export class SupportTicket extends Model<SupportTicketAttributes, SupportTicketCreationAttributes> implements SupportTicketAttributes {
  public id!: string;
  public ticketNumber!: string;
  public userId!: string;
  public userEmail!: string;
  public userName!: string;
  public subject!: string;
  public description!: string;
  public category!: 'technical' | 'billing' | 'general' | 'feedback' | 'bug' | 'feature_request';
  public priority!: 'low' | 'medium' | 'high' | 'urgent';
  public status!: 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
  public assigneeId?: string;
  public assigneeName?: string;
  public tags!: string[];
  public resolvedAt?: Date;
  public closedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

SupportTicket.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    ticketNumber: {
      type: DataTypes.STRING(20),
      unique: true,
      allowNull: false,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    userEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'user_email',
    },
    userName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'user_name',
    },
    subject: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('technical', 'billing', 'general', 'feedback', 'bug', 'feature_request'),
      allowNull: false,
      defaultValue: 'general',
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'medium',
    },
    status: {
      type: DataTypes.ENUM('open', 'in_progress', 'waiting_customer', 'resolved', 'closed'),
      allowNull: false,
      defaultValue: 'open',
    },
    assigneeId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'assignee_id',
    },
    assigneeName: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'assignee_name',
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    resolvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'resolved_at',
    },
    closedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'closed_at',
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
    tableName: 'support_tickets',
    underscored: true,
    timestamps: true,
  }
);

// Ticket Messages
export interface TicketMessageAttributes {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderType: 'user' | 'support';
  content: string;
  attachments: string[];
  createdAt: Date;
}

export interface TicketMessageCreationAttributes extends Optional<TicketMessageAttributes, 'id' | 'attachments' | 'createdAt'> {}

export class TicketMessage extends Model<TicketMessageAttributes, TicketMessageCreationAttributes> implements TicketMessageAttributes {
  public id!: string;
  public ticketId!: string;
  public senderId!: string;
  public senderName!: string;
  public senderType!: 'user' | 'support';
  public content!: string;
  public attachments!: string[];
  public readonly createdAt!: Date;
}

TicketMessage.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    ticketId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'ticket_id',
      references: {
        model: 'support_tickets',
        key: 'id',
      },
    },
    senderId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'sender_id',
    },
    senderName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'sender_name',
    },
    senderType: {
      type: DataTypes.ENUM('user', 'support'),
      allowNull: false,
      field: 'sender_type',
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    attachments: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
  },
  {
    sequelize,
    tableName: 'ticket_messages',
    underscored: true,
    timestamps: true,
    updatedAt: false,
  }
);

// Associations
SupportTicket.hasMany(TicketMessage, { foreignKey: 'ticketId', as: 'messages' });
TicketMessage.belongsTo(SupportTicket, { foreignKey: 'ticketId', as: 'ticket' });

export default SupportTicket;
