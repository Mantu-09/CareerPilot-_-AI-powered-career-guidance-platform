/**
 * College Model
 * 
 * Comprehensive model for colleges and universities management
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// ========================
// College Model
// ========================

interface CollegeAttributes {
  id: string;
  name: string;
  slug: string;
  shortName?: string;
  type: 'university' | 'college' | 'iit' | 'iim' | 'nit' | 'iiit' | 'medical' | 'law' | 'arts' | 'deemed' | 'autonomous' | 'private';
  category: 'engineering' | 'medical' | 'management' | 'law' | 'arts' | 'science' | 'commerce' | 'pharmacy' | 'architecture' | 'design' | 'hospitality' | 'agriculture' | 'education' | 'other';
  affiliation?: string;
  
  // Location
  address: string;
  city: string;
  state: string;
  country: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  
  // Contact
  email?: string;
  phone?: string;
  alternatePhone?: string;
  website?: string;
  
  // Description
  description: string;
  shortDescription?: string;
  vision?: string;
  mission?: string;
  highlights?: string[]; // JSON
  
  // Media
  logo?: string;
  coverImage?: string;
  gallery?: string[]; // JSON array of image URLs
  virtualTourUrl?: string;
  videoUrl?: string;
  
  // Details
  establishedYear?: number;
  approvalBody?: string; // UGC, AICTE, etc.
  accreditations?: string[]; // JSON - NAAC, NBA, etc.
  affiliatedTo?: string;
  
  // Rankings
  nirfRanking?: number;
  nirfCategory?: string;
  nirfYear?: number;
  rankingIndia?: number;
  rankingGlobal?: number;
  rankingSource?: string;
  
  // Stats
  totalStudents?: number;
  totalFaculty?: number;
  studentFacultyRatio?: string;
  campusSizeAcres?: number;
  numberOfDepartments?: number;
  numberOfCourses?: number;
  
  // Admission
  admissionProcess?: string;
  entranceExams?: string[]; // JSON - JEE, NEET, CAT, etc.
  applicationStartDate?: Date;
  applicationEndDate?: Date;
  applicationFee?: number;
  applicationUrl?: string;
  
  // Fees
  averageFees?: number;
  feesRange?: string;
  scholarshipsAvailable: boolean;
  scholarshipDetails?: string;
  
  // Placements
  placementPercentage?: number;
  averagePackage?: number;
  highestPackage?: number;
  medianPackage?: number;
  topRecruiters?: string[]; // JSON
  placementYear?: number;
  
  // Facilities
  facilities?: string[]; // JSON
  hostelAvailable: boolean;
  hostelFeesBoys?: number;
  hostelFeesGirls?: number;
  hostelCapacity?: number;
  messAvailable: boolean;
  transportAvailable: boolean;
  libraryBooks?: number;
  sportsAvailable: boolean;
  sportsFacilities?: string[];
  wifiAvailable: boolean;
  medicalFacility: boolean;
  canteen: boolean;
  
  // Ratings
  overallRating: number;
  academicsRating?: number;
  facultyRating?: number;
  infrastructureRating?: number;
  placementsRating?: number;
  campusLifeRating?: number;
  valueForMoneyRating?: number;
  totalReviews: number;
  
  // Social
  facebookUrl?: string;
  twitterUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  
  // Status
  isActive: boolean;
  isFeatured: boolean;
  isVerified: boolean;
  verifiedAt?: Date;
  verifiedBy?: string;
  
  // SEO
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  
  // Admin
  createdBy?: string;
  updatedBy?: string;
  notes?: string;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface CollegeCreationAttributes extends Optional<CollegeAttributes, 
  'id' | 'slug' | 'overallRating' | 'totalReviews' | 'isActive' | 'isFeatured' | 
  'isVerified' | 'hostelAvailable' | 'messAvailable' | 'transportAvailable' | 
  'sportsAvailable' | 'wifiAvailable' | 'medicalFacility' | 'canteen' | 
  'scholarshipsAvailable' | 'createdAt' | 'updatedAt'> {}

class College extends Model<CollegeAttributes, CollegeCreationAttributes> implements CollegeAttributes {
  public id!: string;
  public name!: string;
  public slug!: string;
  public shortName?: string;
  public type!: 'university' | 'college' | 'iit' | 'iim' | 'nit' | 'iiit' | 'medical' | 'law' | 'arts' | 'deemed' | 'autonomous' | 'private';
  public category!: 'engineering' | 'medical' | 'management' | 'law' | 'arts' | 'science' | 'commerce' | 'pharmacy' | 'architecture' | 'design' | 'hospitality' | 'agriculture' | 'education' | 'other';
  public affiliation?: string;
  
  public address!: string;
  public city!: string;
  public state!: string;
  public country!: string;
  public pincode?: string;
  public latitude?: number;
  public longitude?: number;
  
  public email?: string;
  public phone?: string;
  public alternatePhone?: string;
  public website?: string;
  
  public description!: string;
  public shortDescription?: string;
  public vision?: string;
  public mission?: string;
  public highlights?: string[];
  
  public logo?: string;
  public coverImage?: string;
  public gallery?: string[];
  public virtualTourUrl?: string;
  public videoUrl?: string;
  
  public establishedYear?: number;
  public approvalBody?: string;
  public accreditations?: string[];
  public affiliatedTo?: string;
  
  public nirfRanking?: number;
  public nirfCategory?: string;
  public nirfYear?: number;
  public rankingIndia?: number;
  public rankingGlobal?: number;
  public rankingSource?: string;
  
  public totalStudents?: number;
  public totalFaculty?: number;
  public studentFacultyRatio?: string;
  public campusSizeAcres?: number;
  public numberOfDepartments?: number;
  public numberOfCourses?: number;
  
  public admissionProcess?: string;
  public entranceExams?: string[];
  public applicationStartDate?: Date;
  public applicationEndDate?: Date;
  public applicationFee?: number;
  public applicationUrl?: string;
  
  public averageFees?: number;
  public feesRange?: string;
  public scholarshipsAvailable!: boolean;
  public scholarshipDetails?: string;
  
  public placementPercentage?: number;
  public averagePackage?: number;
  public highestPackage?: number;
  public medianPackage?: number;
  public topRecruiters?: string[];
  public placementYear?: number;
  
  public facilities?: string[];
  public hostelAvailable!: boolean;
  public hostelFeesBoys?: number;
  public hostelFeesGirls?: number;
  public hostelCapacity?: number;
  public messAvailable!: boolean;
  public transportAvailable!: boolean;
  public libraryBooks?: number;
  public sportsAvailable!: boolean;
  public sportsFacilities?: string[];
  public wifiAvailable!: boolean;
  public medicalFacility!: boolean;
  public canteen!: boolean;
  
  public overallRating!: number;
  public academicsRating?: number;
  public facultyRating?: number;
  public infrastructureRating?: number;
  public placementsRating?: number;
  public campusLifeRating?: number;
  public valueForMoneyRating?: number;
  public totalReviews!: number;
  
  public facebookUrl?: string;
  public twitterUrl?: string;
  public linkedinUrl?: string;
  public instagramUrl?: string;
  public youtubeUrl?: string;
  
  public isActive!: boolean;
  public isFeatured!: boolean;
  public isVerified!: boolean;
  public verifiedAt?: Date;
  public verifiedBy?: string;
  
  public metaTitle?: string;
  public metaDescription?: string;
  public keywords?: string[];
  
  public createdBy?: string;
  public updatedBy?: string;
  public notes?: string;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Generate slug from name
  public static generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}

College.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(300),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(350),
      allowNull: false,
      unique: true,
    },
    shortName: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'short_name',
    },
    type: {
      type: DataTypes.ENUM('university', 'college', 'iit', 'iim', 'nit', 'iiit', 'medical', 'law', 'arts', 'deemed', 'autonomous', 'private'),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('engineering', 'medical', 'management', 'law', 'arts', 'science', 'commerce', 'pharmacy', 'architecture', 'design', 'hospitality', 'agriculture', 'education', 'other'),
      allowNull: false,
    },
    affiliation: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'India',
    },
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    alternatePhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'alternate_phone',
    },
    website: {
      type: DataTypes.STRING(300),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    shortDescription: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'short_description',
    },
    vision: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    mission: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    highlights: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    logo: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    coverImage: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'cover_image',
    },
    gallery: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    virtualTourUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'virtual_tour_url',
    },
    videoUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'video_url',
    },
    establishedYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'established_year',
    },
    approvalBody: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'approval_body',
    },
    accreditations: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    affiliatedTo: {
      type: DataTypes.STRING(300),
      allowNull: true,
      field: 'affiliated_to',
    },
    nirfRanking: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'nirf_ranking',
    },
    nirfCategory: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'nirf_category',
    },
    nirfYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'nirf_year',
    },
    rankingIndia: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'ranking_india',
    },
    rankingGlobal: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'ranking_global',
    },
    rankingSource: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'ranking_source',
    },
    totalStudents: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'total_students',
    },
    totalFaculty: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'total_faculty',
    },
    studentFacultyRatio: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'student_faculty_ratio',
    },
    campusSizeAcres: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'campus_size_acres',
    },
    numberOfDepartments: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'number_of_departments',
    },
    numberOfCourses: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'number_of_courses',
    },
    admissionProcess: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'admission_process',
    },
    entranceExams: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'entrance_exams',
    },
    applicationStartDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'application_start_date',
    },
    applicationEndDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'application_end_date',
    },
    applicationFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'application_fee',
    },
    applicationUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'application_url',
    },
    averageFees: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      field: 'average_fees',
    },
    feesRange: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'fees_range',
    },
    scholarshipsAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'scholarships_available',
    },
    scholarshipDetails: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'scholarship_details',
    },
    placementPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'placement_percentage',
    },
    averagePackage: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      field: 'average_package',
    },
    highestPackage: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      field: 'highest_package',
    },
    medianPackage: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      field: 'median_package',
    },
    topRecruiters: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'top_recruiters',
    },
    placementYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'placement_year',
    },
    facilities: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    hostelAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'hostel_available',
    },
    hostelFeesBoys: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'hostel_fees_boys',
    },
    hostelFeesGirls: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'hostel_fees_girls',
    },
    hostelCapacity: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'hostel_capacity',
    },
    messAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'mess_available',
    },
    transportAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'transport_available',
    },
    libraryBooks: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'library_books',
    },
    sportsAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'sports_available',
    },
    sportsFacilities: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'sports_facilities',
    },
    wifiAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'wifi_available',
    },
    medicalFacility: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'medical_facility',
    },
    canteen: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    overallRating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0,
      field: 'overall_rating',
    },
    academicsRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'academics_rating',
    },
    facultyRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'faculty_rating',
    },
    infrastructureRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'infrastructure_rating',
    },
    placementsRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'placements_rating',
    },
    campusLifeRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'campus_life_rating',
    },
    valueForMoneyRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'value_for_money_rating',
    },
    totalReviews: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_reviews',
    },
    facebookUrl: {
      type: DataTypes.STRING(300),
      allowNull: true,
      field: 'facebook_url',
    },
    twitterUrl: {
      type: DataTypes.STRING(300),
      allowNull: true,
      field: 'twitter_url',
    },
    linkedinUrl: {
      type: DataTypes.STRING(300),
      allowNull: true,
      field: 'linkedin_url',
    },
    instagramUrl: {
      type: DataTypes.STRING(300),
      allowNull: true,
      field: 'instagram_url',
    },
    youtubeUrl: {
      type: DataTypes.STRING(300),
      allowNull: true,
      field: 'youtube_url',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_featured',
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_verified',
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'verified_at',
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'verified_by',
    },
    metaTitle: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'meta_title',
    },
    metaDescription: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'meta_description',
    },
    keywords: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'created_by',
    },
    updatedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'updated_by',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'College',
    tableName: 'colleges_v2',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: (college) => {
        if (!college.slug && college.name) {
          college.slug = College.generateSlug(college.name);
        }
      },
      beforeUpdate: (college) => {
        if (college.changed('name') && college.name) {
          college.slug = College.generateSlug(college.name);
        }
      },
    },
  }
);

// ========================
// College Course Model
// ========================

interface CollegeCourseAttributes {
  id: string;
  collegeId: string;
  name: string;
  shortName?: string;
  department: string;
  level: 'undergraduate' | 'postgraduate' | 'diploma' | 'doctorate' | 'certificate';
  duration: string;
  durationMonths: number;
  specialization?: string;
  description?: string;
  eligibility?: string;
  entranceExam?: string;
  totalSeats?: number;
  fees?: number;
  feesPerSemester?: number;
  totalFees?: number;
  scholarshipAvailable: boolean;
  placementPercentage?: number;
  averagePackage?: number;
  highestPackage?: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface CollegeCourseCreationAttributes extends Optional<CollegeCourseAttributes, 
  'id' | 'scholarshipAvailable' | 'isActive' | 'createdAt' | 'updatedAt'> {}

class CollegeCourse extends Model<CollegeCourseAttributes, CollegeCourseCreationAttributes> implements CollegeCourseAttributes {
  public id!: string;
  public collegeId!: string;
  public name!: string;
  public shortName?: string;
  public department!: string;
  public level!: 'undergraduate' | 'postgraduate' | 'diploma' | 'doctorate' | 'certificate';
  public duration!: string;
  public durationMonths!: number;
  public specialization?: string;
  public description?: string;
  public eligibility?: string;
  public entranceExam?: string;
  public totalSeats?: number;
  public fees?: number;
  public feesPerSemester?: number;
  public totalFees?: number;
  public scholarshipAvailable!: boolean;
  public placementPercentage?: number;
  public averagePackage?: number;
  public highestPackage?: number;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CollegeCourse.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
      references: {
        model: 'colleges_v2',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    shortName: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'short_name',
    },
    department: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    level: {
      type: DataTypes.ENUM('undergraduate', 'postgraduate', 'diploma', 'doctorate', 'certificate'),
      allowNull: false,
    },
    duration: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    durationMonths: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'duration_months',
    },
    specialization: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    eligibility: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    entranceExam: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'entrance_exam',
    },
    totalSeats: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'total_seats',
    },
    fees: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    feesPerSemester: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      field: 'fees_per_semester',
    },
    totalFees: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      field: 'total_fees',
    },
    scholarshipAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'scholarship_available',
    },
    placementPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'placement_percentage',
    },
    averagePackage: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      field: 'average_package',
    },
    highestPackage: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      field: 'highest_package',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    modelName: 'CollegeCourse',
    tableName: 'college_courses_v2',
    timestamps: true,
    underscored: true,
  }
);

// ========================
// College Review Model
// ========================

interface CollegeReviewAttributes {
  id: string;
  collegeId: string;
  userId: string;
  courseId?: string;
  title: string;
  review: string;
  overallRating: number;
  academicsRating?: number;
  facultyRating?: number;
  infrastructureRating?: number;
  placementsRating?: number;
  campusLifeRating?: number;
  valueForMoneyRating?: number;
  pros?: string[];
  cons?: string[];
  graduationYear?: number;
  isVerified: boolean;
  isApproved: boolean;
  approvedAt?: Date;
  approvedBy?: string;
  helpfulCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface CollegeReviewCreationAttributes extends Optional<CollegeReviewAttributes, 
  'id' | 'isVerified' | 'isApproved' | 'helpfulCount' | 'createdAt' | 'updatedAt'> {}

class CollegeReview extends Model<CollegeReviewAttributes, CollegeReviewCreationAttributes> implements CollegeReviewAttributes {
  public id!: string;
  public collegeId!: string;
  public userId!: string;
  public courseId?: string;
  public title!: string;
  public review!: string;
  public overallRating!: number;
  public academicsRating?: number;
  public facultyRating?: number;
  public infrastructureRating?: number;
  public placementsRating?: number;
  public campusLifeRating?: number;
  public valueForMoneyRating?: number;
  public pros?: string[];
  public cons?: string[];
  public graduationYear?: number;
  public isVerified!: boolean;
  public isApproved!: boolean;
  public approvedAt?: Date;
  public approvedBy?: string;
  public helpfulCount!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CollegeReview.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    courseId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'course_id',
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    review: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    overallRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      field: 'overall_rating',
    },
    academicsRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'academics_rating',
    },
    facultyRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'faculty_rating',
    },
    infrastructureRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'infrastructure_rating',
    },
    placementsRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'placements_rating',
    },
    campusLifeRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'campus_life_rating',
    },
    valueForMoneyRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'value_for_money_rating',
    },
    pros: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    cons: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    graduationYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'graduation_year',
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_verified',
    },
    isApproved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_approved',
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'approved_at',
    },
    approvedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'approved_by',
    },
    helpfulCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'helpful_count',
    },
  },
  {
    sequelize,
    modelName: 'CollegeReview',
    tableName: 'college_reviews_v2',
    timestamps: true,
    underscored: true,
  }
);

// ========================
// Saved College Model (Wishlist)
// ========================

interface SavedCollegeAttributes {
  id: string;
  userId: string;
  collegeId: string;
  notes?: string;
  priority?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface SavedCollegeCreationAttributes extends Optional<SavedCollegeAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class SavedCollege extends Model<SavedCollegeAttributes, SavedCollegeCreationAttributes> implements SavedCollegeAttributes {
  public id!: string;
  public userId!: string;
  public collegeId!: string;
  public notes?: string;
  public priority?: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

SavedCollege.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    priority: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'SavedCollege',
    tableName: 'saved_colleges_v2',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'college_id'],
      },
    ],
  }
);

// ========================
// Associations
// ========================

College.hasMany(CollegeCourse, { foreignKey: 'college_id', as: 'courses', onDelete: 'CASCADE' });
CollegeCourse.belongsTo(College, { foreignKey: 'college_id', as: 'college' });

College.hasMany(CollegeReview, { foreignKey: 'college_id', as: 'reviews', onDelete: 'CASCADE' });
CollegeReview.belongsTo(College, { foreignKey: 'college_id', as: 'college' });

College.hasMany(SavedCollege, { foreignKey: 'college_id', as: 'savedBy', onDelete: 'CASCADE' });
SavedCollege.belongsTo(College, { foreignKey: 'college_id', as: 'college' });

export { College, CollegeCourse, CollegeReview, SavedCollege };
