import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// Announcement Model
export interface AnnouncementAttributes {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'promotion' | 'maintenance';
  priority: 'low' | 'medium' | 'high';
  targetAudience: string[];
  isActive: boolean;
  isPinned: boolean;
  startDate: Date;
  endDate?: Date;
  createdById: string;
  createdByName: string;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnnouncementCreationAttributes extends Optional<AnnouncementAttributes, 'id' | 'endDate' | 'viewCount' | 'createdAt' | 'updatedAt'> {}

export class Announcement extends Model<AnnouncementAttributes, AnnouncementCreationAttributes> implements AnnouncementAttributes {
  public id!: string;
  public title!: string;
  public content!: string;
  public type!: 'info' | 'warning' | 'success' | 'promotion' | 'maintenance';
  public priority!: 'low' | 'medium' | 'high';
  public targetAudience!: string[];
  public isActive!: boolean;
  public isPinned!: boolean;
  public startDate!: Date;
  public endDate?: Date;
  public createdById!: string;
  public createdByName!: string;
  public viewCount!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Announcement.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('info', 'warning', 'success', 'promotion', 'maintenance'),
      allowNull: false,
      defaultValue: 'info',
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high'),
      allowNull: false,
      defaultValue: 'medium',
    },
    targetAudience: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: ['all'],
      field: 'target_audience',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
    isPinned: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_pinned',
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'start_date',
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'end_date',
    },
    createdById: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'created_by_id',
    },
    createdByName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'created_by_name',
    },
    viewCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'view_count',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    tableName: 'announcements',
    underscored: true,
    timestamps: true,
  }
);

// FAQ Model
export interface FAQAttributes {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
  order: number;
  isActive: boolean;
  viewCount: number;
  helpfulCount: number;
  notHelpfulCount: number;
  createdById: string;
  createdByName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FAQCreationAttributes extends Optional<FAQAttributes, 'id' | 'tags' | 'order' | 'viewCount' | 'helpfulCount' | 'notHelpfulCount' | 'createdAt' | 'updatedAt'> {}

export class FAQ extends Model<FAQAttributes, FAQCreationAttributes> implements FAQAttributes {
  public id!: string;
  public question!: string;
  public answer!: string;
  public category!: string;
  public tags!: string[];
  public order!: number;
  public isActive!: boolean;
  public viewCount!: number;
  public helpfulCount!: number;
  public notHelpfulCount!: number;
  public createdById!: string;
  public createdByName!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

FAQ.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    question: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    answer: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
    viewCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'view_count',
    },
    helpfulCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'helpful_count',
    },
    notHelpfulCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'not_helpful_count',
    },
    createdById: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'created_by_id',
    },
    createdByName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'created_by_name',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    tableName: 'faqs',
    underscored: true,
    timestamps: true,
  }
);

// Career Content Model
export interface CareerAttributes {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  subcategory?: string;
  overview: string;
  skills: string[];
  educationRequired: string[];
  averageSalary: {
    entry: number;
    mid: number;
    senior: number;
    currency: string;
  };
  growthProspects: string;
  workEnvironment: string;
  topCompanies: string[];
  relatedCareers: string[];
  resources: {
    title: string;
    url: string;
    type: string;
  }[];
  isActive: boolean;
  isFeatured: boolean;
  viewCount: number;
  createdById: string;
  createdByName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CareerCreationAttributes extends Optional<CareerAttributes, 'id' | 'subcategory' | 'viewCount' | 'createdAt' | 'updatedAt'> {}

export class Career extends Model<CareerAttributes, CareerCreationAttributes> implements CareerAttributes {
  public id!: string;
  public title!: string;
  public slug!: string;
  public description!: string;
  public category!: string;
  public subcategory?: string;
  public overview!: string;
  public skills!: string[];
  public educationRequired!: string[];
  public averageSalary!: {
    entry: number;
    mid: number;
    senior: number;
    currency: string;
  };
  public growthProspects!: string;
  public workEnvironment!: string;
  public topCompanies!: string[];
  public relatedCareers!: string[];
  public resources!: {
    title: string;
    url: string;
    type: string;
  }[];
  public isActive!: boolean;
  public isFeatured!: boolean;
  public viewCount!: number;
  public createdById!: string;
  public createdByName!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Career.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(200),
      unique: true,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    subcategory: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    overview: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    skills: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    educationRequired: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'education_required',
    },
    averageSalary: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: 'average_salary',
    },
    growthProspects: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'growth_prospects',
    },
    workEnvironment: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'work_environment',
    },
    topCompanies: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'top_companies',
    },
    relatedCareers: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'related_careers',
    },
    resources: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_featured',
    },
    viewCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'view_count',
    },
    createdById: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'created_by_id',
    },
    createdByName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'created_by_name',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    tableName: 'careers',
    underscored: true,
    timestamps: true,
  }
);
