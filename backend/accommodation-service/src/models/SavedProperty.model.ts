import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// ============================================
// Saved Property Interface
// ============================================
export interface SavedPropertyAttributes {
  id: string;
  student_id: string;
  property_id: string;
  notes?: string;
  saved_at?: Date;
}

interface SavedPropertyCreationAttributes extends Optional<SavedPropertyAttributes, 'id'> {}

// ============================================
// Saved Property Model
// ============================================
class SavedProperty extends Model<SavedPropertyAttributes, SavedPropertyCreationAttributes> 
  implements SavedPropertyAttributes {
  
  public id!: string;
  public student_id!: string;
  public property_id!: string;
  public notes?: string;
  public readonly saved_at!: Date;
}

SavedProperty.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    student_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    property_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'properties',
        key: 'id'
      }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    saved_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'saved_properties',
    timestamps: false,
    underscored: true,
    indexes: [
      { fields: ['student_id'] },
      { fields: ['property_id'] },
      { fields: ['student_id', 'property_id'], unique: true }
    ]
  }
);

export default SavedProperty;
