import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * StudySession Attributes Interface
 */
interface StudySessionAttributes {
  id: string;
  user_id: string;
  goal_id?: string;
  task_id?: string;
  start_time: Date;
  end_time?: Date;
  duration_seconds?: number;
  notes?: string;
  mood?: 'focused' | 'distracted' | 'tired' | 'energetic';
  created_at?: Date;
}

interface StudySessionCreationAttributes extends Optional<StudySessionAttributes, 
  'id' | 'created_at'> {}

/**
 * StudySession Model
 */
class StudySession extends Model<StudySessionAttributes, StudySessionCreationAttributes> 
  implements StudySessionAttributes {
  
  public id!: string;
  public user_id!: string;
  public goal_id?: string;
  public task_id?: string;
  public start_time!: Date;
  public end_time?: Date;
  public duration_seconds?: number;
  public notes?: string;
  public mood?: 'focused' | 'distracted' | 'tired' | 'energetic';

  public readonly created_at!: Date;

  /**
   * Calculate duration if not set
   */
  public calculateDuration(): number {
    if (this.duration_seconds) return this.duration_seconds;
    if (this.end_time && this.start_time) {
      return Math.floor((new Date(this.end_time).getTime() - new Date(this.start_time).getTime()) / 1000);
    }
    return 0;
  }

  /**
   * Format duration as human readable
   */
  public formatDuration(): string {
    const seconds = this.calculateDuration();
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }
}

StudySession.init(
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
    goal_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    task_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    start_time: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    end_time: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    duration_seconds: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    mood: {
      type: DataTypes.ENUM('focused', 'distracted', 'tired', 'energetic'),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'StudySession',
    tableName: 'study_sessions',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['goal_id'] },
      { fields: ['start_time'] },
    ],
  }
);

export default StudySession;
