import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * StudyTemplate Attributes Interface
 */
interface StudyTemplateAttributes {
  id: string;
  name: string;
  slug: string;
  description?: string;
  category: string;
  exam_name?: string;
  duration_months: number;
  subjects: string; // JSON array
  icon?: string;
  color?: string;
  milestones_template?: string; // JSON array
  daily_hours_recommended: number;
  is_active: boolean;
  created_at?: Date;
}

interface StudyTemplateCreationAttributes extends Optional<StudyTemplateAttributes, 
  'id' | 'slug' | 'is_active' | 'daily_hours_recommended' | 'created_at'> {}

/**
 * StudyTemplate Model
 */
class StudyTemplate extends Model<StudyTemplateAttributes, StudyTemplateCreationAttributes> 
  implements StudyTemplateAttributes {
  
  public id!: string;
  public name!: string;
  public slug!: string;
  public description?: string;
  public category!: string;
  public exam_name?: string;
  public duration_months!: number;
  public subjects!: string;
  public icon?: string;
  public color?: string;
  public milestones_template?: string;
  public daily_hours_recommended!: number;
  public is_active!: boolean;

  public readonly created_at!: Date;

  public getSubjects(): string[] {
    if (!this.subjects) return [];
    try {
      return JSON.parse(this.subjects);
    } catch {
      return [];
    }
  }

  public getMilestonesTemplate(): any[] {
    if (!this.milestones_template) return [];
    try {
      return JSON.parse(this.milestones_template);
    } catch {
      return [];
    }
  }

  public static generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}

StudyTemplate.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    exam_name: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    duration_months: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    subjects: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON array of subjects',
    },
    icon: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    color: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    milestones_template: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of milestone templates',
    },
    daily_hours_recommended: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 6,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: 'StudyTemplate',
    tableName: 'study_templates',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    hooks: {
      beforeCreate: (template) => {
        if (!template.slug) {
          template.slug = StudyTemplate.generateSlug(template.name);
        }
      },
    },
  }
);

export default StudyTemplate;
