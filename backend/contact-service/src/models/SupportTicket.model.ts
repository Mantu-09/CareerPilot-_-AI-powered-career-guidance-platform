import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface SupportTicketAttributes {
  id: number;
  ticketNumber: string;
  userId: number;
  subject: string;
  description: string;
  category: 'account' | 'payment' | 'technical' | 'content' | 'feature_request' | 'bug' | 'other';
  status: 'open' | 'in_progress' | 'pending_user' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedTo?: number;
  attachments?: string[];
  resolvedAt?: Date;
  closedAt?: Date;
  satisfactionRating?: number;
  satisfactionFeedback?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface SupportTicketCreationAttributes extends Optional<SupportTicketAttributes, 'id' | 'status' | 'priority'> {}

class SupportTicket extends Model<SupportTicketAttributes, SupportTicketCreationAttributes> 
  implements SupportTicketAttributes {
  public id!: number;
  public ticketNumber!: string;
  public userId!: number;
  public subject!: string;
  public description!: string;
  public category!: 'account' | 'payment' | 'technical' | 'content' | 'feature_request' | 'bug' | 'other';
  public status!: 'open' | 'in_progress' | 'pending_user' | 'resolved' | 'closed';
  public priority!: 'low' | 'medium' | 'high' | 'critical';
  public assignedTo?: number;
  public attachments?: string[];
  public resolvedAt?: Date;
  public closedAt?: Date;
  public satisfactionRating?: number;
  public satisfactionFeedback?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

SupportTicket.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    ticketNumber: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
      field: 'ticket_number'
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id'
    },
    subject: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    category: {
      type: DataTypes.ENUM('account', 'payment', 'technical', 'content', 'feature_request', 'bug', 'other'),
      allowNull: false,
      defaultValue: 'other'
    },
    status: {
      type: DataTypes.ENUM('open', 'in_progress', 'pending_user', 'resolved', 'closed'),
      allowNull: false,
      defaultValue: 'open'
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      allowNull: false,
      defaultValue: 'medium'
    },
    assignedTo: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'assigned_to'
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    resolvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'resolved_at'
    },
    closedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'closed_at'
    },
    satisfactionRating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'satisfaction_rating',
      validate: {
        min: 1,
        max: 5
      }
    },
    satisfactionFeedback: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'satisfaction_feedback'
    }
  },
  {
    sequelize,
    tableName: 'support_tickets',
    modelName: 'SupportTicket',
    hooks: {
      beforeCreate: (ticket: SupportTicket) => {
        // Generate ticket number: TKT-YYYYMMDD-XXXXX
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
        ticket.ticketNumber = `TKT-${dateStr}-${random}`;
      }
    }
  }
);

export default SupportTicket;
