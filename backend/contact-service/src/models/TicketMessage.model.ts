import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface TicketMessageAttributes {
  id: number;
  ticketId: number;
  senderId: number;
  senderType: 'user' | 'support' | 'system';
  message: string;
  attachments?: string[];
  isInternal: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TicketMessageCreationAttributes extends Optional<TicketMessageAttributes, 'id' | 'isInternal'> {}

class TicketMessage extends Model<TicketMessageAttributes, TicketMessageCreationAttributes> 
  implements TicketMessageAttributes {
  public id!: number;
  public ticketId!: number;
  public senderId!: number;
  public senderType!: 'user' | 'support' | 'system';
  public message!: string;
  public attachments?: string[];
  public isInternal!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

TicketMessage.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    ticketId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'ticket_id'
    },
    senderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'sender_id'
    },
    senderType: {
      type: DataTypes.ENUM('user', 'support', 'system'),
      allowNull: false,
      field: 'sender_type'
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    isInternal: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_internal'
    }
  },
  {
    sequelize,
    tableName: 'ticket_messages',
    modelName: 'TicketMessage'
  }
);

export default TicketMessage;
