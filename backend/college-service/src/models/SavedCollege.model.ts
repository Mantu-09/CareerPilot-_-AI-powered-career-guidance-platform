import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * SavedCollege Attributes Interface
 */
interface SavedCollegeAttributes {
  id: string;
  user_id: string;
  college_id: string;
  notes?: string;
  created_at?: Date;
}

interface SavedCollegeCreationAttributes extends Optional<SavedCollegeAttributes, 'id' | 'notes' | 'created_at'> {}

/**
 * SavedCollege Model
 */
class SavedCollege extends Model<SavedCollegeAttributes, SavedCollegeCreationAttributes> 
  implements SavedCollegeAttributes {
  
  public id!: string;
  public user_id!: string;
  public college_id!: string;
  public notes?: string;

  public readonly created_at!: Date;
}

/**
 * Initialize SavedCollege Model
 */
SavedCollege.init(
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
    college_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'SavedCollege',
    tableName: 'saved_colleges',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      { 
        unique: true,
        fields: ['user_id', 'college_id'],
      },
    ],
  }
);

export default SavedCollege;
