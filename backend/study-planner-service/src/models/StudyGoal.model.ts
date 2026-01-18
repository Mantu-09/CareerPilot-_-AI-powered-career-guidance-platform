import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * StudyGoal Attributes Interface
 */
interface StudyGoalAttributes {
  id: string;
  user_id: string;
  template_id?: string;
  title: string;
  description?: string;
  target_date?: Date;
  category?: string;
  priority: 'high' | 'medium' | 'low';
  progress: number;
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  created_at?: Date;
  updated_at?: Date;
}

interface StudyGoalCreationAttributes extends Optional<StudyGoalAttributes, 
  'id' | 'priority' | 'progress' | 'status' | 'created_at' | 'updated_at'> {}

/**
 * StudyGoal Model
 */
class StudyGoal extends Model<StudyGoalAttributes, StudyGoalCreationAttributes> 
  implements StudyGoalAttributes {
  
  public id!: string;
  public user_id!: string;
  public template_id?: string;
  public title!: string;
  public description?: string;
  public target_date?: Date;
  public category?: string;
  public priority!: 'high' | 'medium' | 'low';
  public progress!: number;
  public status!: 'active' | 'completed' | 'paused' | 'cancelled';

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

StudyGoal.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    template_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    target_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    priority: {
      type: DataTypes.ENUM('high', 'medium', 'low'),
      allowNull: false,
      defaultValue: 'medium',
    },
    progress: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100,
      },
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'paused', 'cancelled'),
      allowNull: false,
      defaultValue: 'active',
    },
  },
  {
    sequelize,
    modelName: 'StudyGoal',
    tableName: 'study_goals',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['status'] },
    ],
  }
);

export default StudyGoal;
