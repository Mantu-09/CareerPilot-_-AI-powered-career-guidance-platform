import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface ContactSubmissionAttributes {
  id: number;
  userId?: number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  category: 'general' | 'technical' | 'feedback' | 'partnership' | 'complaint' | 'other';
  status: 'new' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: number;
  resolvedAt?: Date;
  response?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ContactSubmissionCreationAttributes extends Optional<ContactSubmissionAttributes, 'id' | 'status' | 'priority'> {}

class ContactSubmission extends Model<ContactSubmissionAttributes, ContactSubmissionCreationAttributes> 
  implements ContactSubmissionAttributes {
  public id!: number;
  public userId?: number;
  public name!: string;
  public email!: string;
  public phone?: string;
  public subject!: string;
  public message!: string;
  public category!: 'general' | 'technical' | 'feedback' | 'partnership' | 'complaint' | 'other';
  public status!: 'new' | 'in_progress' | 'resolved' | 'closed';
  public priority!: 'low' | 'medium' | 'high' | 'urgent';
  public assignedTo?: number;
  public resolvedAt?: Date;
  public response?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

ContactSubmission.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'user_id'
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    subject: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    category: {
      type: DataTypes.ENUM('general', 'technical', 'feedback', 'partnership', 'complaint', 'other'),
      allowNull: false,
      defaultValue: 'general'
    },
    status: {
      type: DataTypes.ENUM('new', 'in_progress', 'resolved', 'closed'),
      allowNull: false,
      defaultValue: 'new'
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'medium'
    },
    assignedTo: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'assigned_to'
    },
    resolvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'resolved_at'
    },
    response: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'contact_submissions',
    modelName: 'ContactSubmission'
  }
);

export default ContactSubmission;
