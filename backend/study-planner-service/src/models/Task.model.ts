import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Task Attributes Interface
 */
interface TaskAttributes {
  id: string;
  goal_id?: string;
  milestone_id?: string;
  user_id: string;
  title: string;
  description?: string;
  duration_minutes: number;
  scheduled_date?: Date;
  scheduled_time?: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  completed_at?: Date;
  created_at?: Date;
}

interface TaskCreationAttributes extends Optional<TaskAttributes, 
  'id' | 'duration_minutes' | 'priority' | 'completed' | 'created_at'> {}

/**
 * Task Model
 */
class Task extends Model<TaskAttributes, TaskCreationAttributes> 
  implements TaskAttributes {
  
  public id!: string;
  public goal_id?: string;
  public milestone_id?: string;
  public user_id!: string;
  public title!: string;
  public description?: string;
  public duration_minutes!: number;
  public scheduled_date?: Date;
  public scheduled_time?: string;
  public priority!: 'high' | 'medium' | 'low';
  public completed!: boolean;
  public completed_at?: Date;

  public readonly created_at!: Date;
}

Task.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    goal_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    milestone_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    user_id: {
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
    duration_minutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30,
    },
    scheduled_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    scheduled_time: {
      type: DataTypes.TIME,
      allowNull: true,
    },
    priority: {
      type: DataTypes.ENUM('high', 'medium', 'low'),
      allowNull: false,
      defaultValue: 'medium',
    },
    completed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Task',
    tableName: 'tasks',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['goal_id'] },
      { fields: ['scheduled_date'] },
    ],
  }
);

export default Task;
