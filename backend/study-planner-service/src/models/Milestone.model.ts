import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Milestone Attributes Interface
 */
interface MilestoneAttributes {
  id: string;
  goal_id: string;
  title: string;
  description?: string;
  due_date?: Date;
  order_index: number;
  completed: boolean;
  completed_at?: Date;
  created_at?: Date;
}

interface MilestoneCreationAttributes extends Optional<MilestoneAttributes, 
  'id' | 'order_index' | 'completed' | 'created_at'> {}

/**
 * Milestone Model
 */
class Milestone extends Model<MilestoneAttributes, MilestoneCreationAttributes> 
  implements MilestoneAttributes {
  
  public id!: string;
  public goal_id!: string;
  public title!: string;
  public description?: string;
  public due_date?: Date;
  public order_index!: number;
  public completed!: boolean;
  public completed_at?: Date;

  public readonly created_at!: Date;
}

Milestone.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    goal_id: {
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
    due_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    order_index: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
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
    modelName: 'Milestone',
    tableName: 'milestones',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      { fields: ['goal_id'] },
    ],
  }
);

export default Milestone;
