import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * CollegePlacement Attributes Interface
 */
interface CollegePlacementAttributes {
  id: string;
  college_id: string;
  course_id?: string;
  year: number;
  students_placed?: number;
  total_students?: number;
  placement_percentage?: number;
  avg_package?: number;
  median_package?: number;
  highest_package?: number;
  lowest_package?: number;
  currency: string;
  top_recruiters?: string; // JSON array
  created_at?: Date;
}

interface CollegePlacementCreationAttributes extends Optional<CollegePlacementAttributes, 
  'id' | 'currency' | 'created_at'> {}

/**
 * CollegePlacement Model
 */
class CollegePlacement extends Model<CollegePlacementAttributes, CollegePlacementCreationAttributes> 
  implements CollegePlacementAttributes {
  
  public id!: string;
  public college_id!: string;
  public course_id?: string;
  public year!: number;
  public students_placed?: number;
  public total_students?: number;
  public placement_percentage?: number;
  public avg_package?: number;
  public median_package?: number;
  public highest_package?: number;
  public lowest_package?: number;
  public currency!: string;
  public top_recruiters?: string;

  public readonly created_at!: Date;

  /**
   * Get top recruiters as array
   */
  public getTopRecruiters(): string[] {
    if (!this.top_recruiters) return [];
    try {
      return JSON.parse(this.top_recruiters);
    } catch {
      return [];
    }
  }
}

/**
 * Initialize CollegePlacement Model
 */
CollegePlacement.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    college_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    course_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    students_placed: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    total_students: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    placement_percentage: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    avg_package: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    median_package: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    highest_package: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    lowest_package: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    currency: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'INR',
    },
    top_recruiters: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of top recruiters',
    },
  },
  {
    sequelize,
    modelName: 'CollegePlacement',
    tableName: 'college_placements',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      { fields: ['college_id'] },
      { fields: ['year'] },
    ],
  }
);

export default CollegePlacement;
