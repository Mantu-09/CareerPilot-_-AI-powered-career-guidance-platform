import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Main Paper Model
export interface PaperAttributes {
  id: string;
  categoryId: string;
  examTypeId: string;
  boardId?: string;
  subjectId: string;
  
  // Paper Details
  title: string;
  slug: string;
  description?: string;
  year: number;
  month?: string;
  
  // For School Papers
  classLevel?: string; // '10', '11', '12'
  stream?: 'science' | 'commerce' | 'arts' | 'general';
  
  // For College Papers
  semester?: number;
  course?: string; // B.Tech, BCA, MBA, etc.
  specialization?: string;
  
  // For Competitive Exams
  examSession?: string; // 'January', 'April', 'Shift-1', etc.
  paperSet?: string; // Set A, Set B, etc.
  
  // File Details
  fileUrl: string;
  fileSize?: number; // in bytes
  fileType: string; // pdf, doc, etc.
  pageCount?: number;
  
  // Solution
  hasSolution: boolean;
  solutionUrl?: string;
  
  // Metadata
  language: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  duration?: string;
  totalMarks?: number;
  
  // Stats
  downloadCount: number;
  viewCount: number;
  rating?: number;
  ratingCount: number;
  
  // Tags for search
  tags?: string;
  
  // Status
  isVerified: boolean;
  isFeatured: boolean;
  isActive: boolean;
  
  uploadedBy?: string;
  verifiedBy?: string;

  // Multi-language PDF URLs
  languageEnUrl?: string;
  languageHiUrl?: string;
  solutionEnUrl?: string;
  solutionHiUrl?: string;

  // Digital Exam Support
  hasDigitalExam?: boolean;
  durationMinutes?: number;
  createdBy?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

interface PaperCreationAttributes extends Optional<PaperAttributes,
  | 'id'
  | 'downloadCount'
  | 'viewCount'
  | 'ratingCount'
  | 'isVerified'
  | 'isFeatured'
  | 'isActive'
  | 'languageEnUrl'
  | 'languageHiUrl'
  | 'solutionEnUrl'
  | 'solutionHiUrl'
  | 'hasDigitalExam'
  | 'durationMinutes'
  | 'createdBy'
  | 'createdAt'
  | 'updatedAt'
> {}

export class Paper extends Model<PaperAttributes, PaperCreationAttributes> implements PaperAttributes {
  public id!: string;
  public categoryId!: string;
  public examTypeId!: string;
  public boardId?: string;
  public subjectId!: string;
  
  public title!: string;
  public slug!: string;
  public description?: string;
  public year!: number;
  public month?: string;
  
  public classLevel?: string;
  public stream?: 'science' | 'commerce' | 'arts' | 'general';
  
  public semester?: number;
  public course?: string;
  public specialization?: string;
  
  public examSession?: string;
  public paperSet?: string;
  
  public fileUrl!: string;
  public fileSize?: number;
  public fileType!: string;
  public pageCount?: number;
  
  public hasSolution!: boolean;
  public solutionUrl?: string;
  
  public language!: string;
  public difficulty?: 'easy' | 'medium' | 'hard';
  public duration?: string;
  public totalMarks?: number;
  
  public downloadCount!: number;
  public viewCount!: number;
  public rating?: number;
  public ratingCount!: number;
  
  public tags?: string;
  
  public isVerified!: boolean;
  public isFeatured!: boolean;
  public isActive!: boolean;
  
  public uploadedBy?: string;
  public verifiedBy?: string;

  public languageEnUrl?: string;
  public languageHiUrl?: string;
  public solutionEnUrl?: string;
  public solutionHiUrl?: string;
  public hasDigitalExam?: boolean;
  public durationMinutes?: number;
  public createdBy?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Paper.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'paper_categories',
        key: 'id',
      },
    },
    examTypeId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'exam_types',
        key: 'id',
      },
    },
    boardId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'boards',
        key: 'id',
      },
    },
    subjectId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'subjects',
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(500),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    month: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    classLevel: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    stream: {
      type: DataTypes.ENUM('science', 'commerce', 'arts', 'general'),
      allowNull: true,
    },
    semester: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    course: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    specialization: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    examSession: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    paperSet: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    fileUrl: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    fileSize: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    fileType: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'pdf',
    },
    pageCount: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    hasSolution: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    solutionUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    language: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'English',
    },
    difficulty: {
      type: DataTypes.ENUM('easy', 'medium', 'hard'),
      allowNull: true,
    },
    duration: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    totalMarks: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    downloadCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    rating: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    ratingCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    tags: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Comma-separated tags for search',
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    uploadedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    languageEnUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'language_en_url',
    },
    languageHiUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'language_hi_url',
    },
    solutionEnUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'solution_en_url',
    },
    solutionHiUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'solution_hi_url',
    },
    hasDigitalExam: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'has_digital_exam',
    },
    durationMinutes: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'duration_minutes',
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'created_by',
    },
  },
  {
    sequelize,
    tableName: 'papers',
    timestamps: true,
    indexes: [
      { fields: ['categoryId'] },
      { fields: ['examTypeId'] },
      { fields: ['boardId'] },
      { fields: ['subjectId'] },
      { fields: ['year'] },
      { fields: ['classLevel'] },
      { fields: ['isActive'] },
      { fields: ['isFeatured'] },
    ],
  }
);

export default Paper;
