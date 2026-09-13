/**
 * Job and Internship Model
 * 
 * Comprehensive model for managing job and internship listings
 */

import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// Job Listing Attributes
export interface JobAttributes {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  companyWebsite?: string;
  type: 'full-time' | 'part-time' | 'internship' | 'contract' | 'freelance';
  category: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  qualifications: string[];
  experience: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryType: 'monthly' | 'yearly' | 'hourly' | 'stipend';
  currency: string;
  location: string;
  locationType: 'remote' | 'onsite' | 'hybrid';
  city?: string;
  state?: string;
  country: string;
  duration?: string; // For internships
  openings: number;
  applicationDeadline?: Date;
  startDate?: Date;
  benefits: string[];
  perks: string[];
  workingDays?: string;
  workingHours?: string;
  industry: string;
  department?: string;
  educationLevel: string[];
  targetCourses: string[];
  eligibilityCriteria?: string;
  applicationProcess?: string;
  contactEmail?: string;
  contactPhone?: string;
  applyLink?: string;
  customFields: { label: string; value: string }[];
  status: 'active' | 'inactive' | 'closed' | 'draft' | 'expired';
  isFeatured: boolean;
  isUrgent: boolean;
  viewCount: number;
  applicationCount: number;
  ppoOffer?: string;
  tags: string[];
  createdById: string;
  createdByName: string;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobCreationAttributes extends Optional<JobAttributes, 
  'id' | 'companyLogo' | 'companyWebsite' | 'salaryMin' | 'salaryMax' | 
  'city' | 'state' | 'duration' | 'applicationDeadline' | 'startDate' |
  'workingDays' | 'workingHours' | 'department' | 'eligibilityCriteria' |
  'applicationProcess' | 'contactEmail' | 'contactPhone' | 'applyLink' | 'ppoOffer' |
  'customFields' | 'publishedAt' | 'viewCount' | 'applicationCount' | 'createdAt' | 'updatedAt'> {}

export class Job extends Model<JobAttributes, JobCreationAttributes> implements JobAttributes {
  public id!: string;
  public title!: string;
  public company!: string;
  public companyLogo?: string;
  public companyWebsite?: string;
  public type!: 'full-time' | 'part-time' | 'internship' | 'contract' | 'freelance';
  public category!: string;
  public description!: string;
  public responsibilities!: string[];
  public requirements!: string[];
  public skills!: string[];
  public qualifications!: string[];
  public experience!: string;
  public salaryMin?: number;
  public salaryMax?: number;
  public salaryType!: 'monthly' | 'yearly' | 'hourly' | 'stipend';
  public currency!: string;
  public location!: string;
  public locationType!: 'remote' | 'onsite' | 'hybrid';
  public city?: string;
  public state?: string;
  public country!: string;
  public duration?: string;
  public openings!: number;
  public applicationDeadline?: Date;
  public startDate?: Date;
  public benefits!: string[];
  public perks!: string[];
  public workingDays?: string;
  public workingHours?: string;
  public industry!: string;
  public department?: string;
  public educationLevel!: string[];
  public targetCourses!: string[];
  public eligibilityCriteria?: string;
  public applicationProcess?: string;
  public contactEmail?: string;
  public contactPhone?: string;
  public applyLink?: string;
  public ppoOffer?: string;
  public customFields!: { label: string; value: string }[];
  public status!: 'active' | 'inactive' | 'closed' | 'draft' | 'expired';
  public isFeatured!: boolean;
  public isUrgent!: boolean;
  public viewCount!: number;
  public applicationCount!: number;
  public tags!: string[];
  public createdById!: string;
  public createdByName!: string;
  public publishedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Job.init(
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
    company: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    companyLogo: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'company_logo',
    },
    companyWebsite: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'company_website',
    },
    type: {
      type: DataTypes.ENUM('full-time', 'part-time', 'internship', 'contract', 'freelance'),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    responsibilities: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    requirements: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    skills: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    qualifications: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    experience: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    salaryMin: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'salary_min',
    },
    salaryMax: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'salary_max',
    },
    salaryType: {
      type: DataTypes.ENUM('monthly', 'yearly', 'hourly', 'stipend'),
      allowNull: false,
      defaultValue: 'monthly',
      field: 'salary_type',
    },
    currency: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'INR',
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    locationType: {
      type: DataTypes.ENUM('remote', 'onsite', 'hybrid'),
      allowNull: false,
      defaultValue: 'onsite',
      field: 'location_type',
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'India',
    },
    duration: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    openings: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    applicationDeadline: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'application_deadline',
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'start_date',
    },
    benefits: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    perks: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    workingDays: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'working_days',
    },
    workingHours: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'working_hours',
    },
    industry: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    department: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    educationLevel: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'education_level',
    },
    targetCourses: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'target_courses',
    },
    eligibilityCriteria: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'eligibility_criteria',
    },
    applicationProcess: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'application_process',
    },
    contactEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'contact_email',
    },
    contactPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'contact_phone',
    },
    applyLink: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'apply_link',
    },
    ppoOffer: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'ppo_offer',
    },
    customFields: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'custom_fields',
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'closed', 'draft', 'expired'),
      allowNull: false,
      defaultValue: 'draft',
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_featured',
    },
    isUrgent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_urgent',
    },
    viewCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'view_count',
    },
    applicationCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'application_count',
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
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
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'published_at',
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
    tableName: 'jobs',
    underscored: true,
    timestamps: true,
  }
);

// Job Application Attributes
export interface JobApplicationAttributes {
  id: string;
  jobId: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone?: string;
  resumeUrl?: string;
  coverLetter?: string;
  portfolio?: string;
  linkedIn?: string;
  github?: string;
  experience: string;
  currentEducation?: string;
  college?: string;
  graduationYear?: number;
  cgpa?: number;
  skills: string[];
  whyInterested?: string;
  expectedSalary?: number;
  noticePeriod?: string;
  availability?: string;
  additionalInfo?: string;
  status: 'pending' | 'reviewing' | 'shortlisted' | 'interviewed' | 'offered' | 'hired' | 'rejected' | 'withdrawn';
  reviewNotes?: string;
  reviewedById?: string;
  reviewedByName?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobApplicationCreationAttributes extends Optional<JobApplicationAttributes,
  'id' | 'applicantPhone' | 'resumeUrl' | 'coverLetter' | 'portfolio' | 'linkedIn' |
  'github' | 'currentEducation' | 'college' | 'graduationYear' | 'cgpa' |
  'whyInterested' | 'expectedSalary' | 'noticePeriod' | 'availability' |
  'additionalInfo' | 'reviewNotes' | 'reviewedById' | 'reviewedByName' |
  'reviewedAt' | 'createdAt' | 'updatedAt'> {}

export class JobApplication extends Model<JobApplicationAttributes, JobApplicationCreationAttributes> implements JobApplicationAttributes {
  public id!: string;
  public jobId!: string;
  public userId!: string;
  public applicantName!: string;
  public applicantEmail!: string;
  public applicantPhone?: string;
  public resumeUrl?: string;
  public coverLetter?: string;
  public portfolio?: string;
  public linkedIn?: string;
  public github?: string;
  public experience!: string;
  public currentEducation?: string;
  public college?: string;
  public graduationYear?: number;
  public cgpa?: number;
  public skills!: string[];
  public whyInterested?: string;
  public expectedSalary?: number;
  public noticePeriod?: string;
  public availability?: string;
  public additionalInfo?: string;
  public status!: 'pending' | 'reviewing' | 'shortlisted' | 'interviewed' | 'offered' | 'hired' | 'rejected' | 'withdrawn';
  public reviewNotes?: string;
  public reviewedById?: string;
  public reviewedByName?: string;
  public reviewedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

JobApplication.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    jobId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'job_id',
      references: {
        model: 'jobs',
        key: 'id',
      },
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    applicantName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'applicant_name',
    },
    applicantEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'applicant_email',
    },
    applicantPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'applicant_phone',
    },
    resumeUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'resume_url',
    },
    coverLetter: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'cover_letter',
    },
    portfolio: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    linkedIn: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'linkedin',
    },
    github: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    experience: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    currentEducation: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'current_education',
    },
    college: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    graduationYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'graduation_year',
    },
    cgpa: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
    },
    skills: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    whyInterested: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'why_interested',
    },
    expectedSalary: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'expected_salary',
    },
    noticePeriod: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'notice_period',
    },
    availability: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    additionalInfo: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'additional_info',
    },
    status: {
      type: DataTypes.ENUM('pending', 'reviewing', 'shortlisted', 'interviewed', 'offered', 'hired', 'rejected', 'withdrawn'),
      allowNull: false,
      defaultValue: 'pending',
    },
    reviewNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'review_notes',
    },
    reviewedById: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'reviewed_by_id',
    },
    reviewedByName: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'reviewed_by_name',
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'reviewed_at',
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
    tableName: 'job_applications',
    underscored: true,
    timestamps: true,
  }
);

// Define Associations
Job.hasMany(JobApplication, {
  foreignKey: 'jobId',
  as: 'applications',
  onDelete: 'CASCADE',
});

JobApplication.belongsTo(Job, {
  foreignKey: 'jobId',
  as: 'job',
});

export default Job;
