import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

// Coaching Institute Types
export type CoachingType = 'iit_jee' | 'neet' | 'upsc' | 'cat' | 'gate' | 'bank' | 'ssc' | 'state_psc' | 'clat' | 'nda' | 'ca' | 'cs' | 'gmat' | 'gre' | 'ielts' | 'toefl' | 'class_11_12' | 'class_9_10' | 'foundation' | 'multi_exam' | 'other';

export type CoachingCategory = 'engineering' | 'medical' | 'civil_services' | 'management' | 'banking' | 'law' | 'defence' | 'commerce' | 'abroad_studies' | 'school' | 'competitive' | 'skill_development' | 'other';

export type CourseMode = 'offline' | 'online' | 'hybrid';

export type BatchType = 'regular' | 'weekend' | 'crash' | 'intensive' | 'correspondence' | 'test_series';

// ============================================
// COACHING INSTITUTE MODEL
// ============================================
export interface CoachingAttributes {
  id: string;
  
  // Basic Information
  name: string;
  slug: string;
  shortName?: string;
  tagline?: string;
  type: CoachingType;
  category: CoachingCategory;
  
  // Location
  address?: string;
  landmark?: string;
  city: string;
  state: string;
  country: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  
  // Contact Information
  phone?: string;
  alternatePhone?: string;
  email?: string;
  website?: string;
  
  // Description
  description?: string;
  shortDescription?: string;
  highlights?: string[];
  usps?: string[]; // Unique Selling Points
  
  // Media
  logo?: string;
  coverImage?: string;
  gallery?: string[];
  introVideo?: string;
  virtualTour?: string;
  
  // Establishment Details
  establishedYear?: number;
  founderName?: string;
  founderBackground?: string;
  
  // Exams Covered
  examsCovered?: string[]; // JEE, NEET, UPSC, CAT, etc.
  primaryExam?: string;
  
  // Courses & Programs
  coursesOffered?: string[];
  programDurations?: object; // { "2 Year": "JEE Complete", "1 Year": "JEE Dropper" }
  
  // Batches
  batchTypes?: BatchType[];
  batchSizes?: object; // { "regular": 40, "premium": 20 }
  currentBatches?: number;
  upcomingBatches?: object[];
  
  // Mode of Learning
  courseMode: CourseMode;
  hasOnlineClasses: boolean;
  hasOfflineClasses: boolean;
  hasHybridMode: boolean;
  
  // Faculty Information
  totalFaculty?: number;
  seniorFaculty?: number;
  facultyFromIIT?: number;
  facultyFromAIIMS?: number;
  facultyFromIIM?: number;
  facultyExperience?: string; // "Average 10+ years"
  starFaculty?: object[]; // [{ name, qualification, experience, subject }]
  
  // Infrastructure
  totalCenters?: number;
  centerLocations?: string[];
  classroomCapacity?: number;
  hasLibrary: boolean;
  hasStudyRoom: boolean;
  hasDoubtClearing: boolean;
  hasTestCenter: boolean;
  hasHostel: boolean;
  hasTransport: boolean;
  hasCafeteria: boolean;
  hasAC: boolean;
  hasWifi: boolean;
  infrastructureHighlights?: string[];
  
  // Fees Structure
  feeRange?: string; // "50,000 - 2,00,000"
  averageFees?: number;
  minFees?: number;
  maxFees?: number;
  feeStructure?: object; // { "2 Year Program": 150000, "1 Year Crash": 80000 }
  scholarshipAvailable: boolean;
  scholarshipDetails?: string;
  emiAvailable: boolean;
  emiOptions?: string;
  
  // Results & Achievements
  totalSelections?: number;
  yearlySelections?: object; // { "2024": 500, "2023": 450 }
  topRankers?: object[]; // [{ name, rank, exam, year, photo }]
  successRate?: number;
  top100Count?: number;
  top1000Count?: number;
  airCount?: number; // All India Rank holders
  
  // Awards & Recognition
  awards?: string[];
  certifications?: string[];
  affiliations?: string[];
  mediaFeatures?: string[];
  
  // Study Material
  hasStudyMaterial: boolean;
  studyMaterialType?: string; // "Printed + Digital"
  hasTestSeries: boolean;
  testSeriesDetails?: string;
  hasDPP: boolean; // Daily Practice Problems
  hasVideoLectures: boolean;
  hasLiveClasses: boolean;
  hasMobileApp: boolean;
  appDetails?: string;
  
  // Support Services
  hasPersonalMentor: boolean;
  hasPTM: boolean; // Parent Teacher Meeting
  hasProgressTracking: boolean;
  hasCareerCounseling: boolean;
  hasMotivationalSessions: boolean;
  supportFeatures?: string[];
  
  // Timings
  operatingHours?: string;
  weekdayTimings?: string;
  weekendTimings?: string;
  is24x7?: boolean;
  
  // Ratings & Reviews
  overallRating: number;
  totalReviews: number;
  facultyRating?: number;
  infrastructureRating?: number;
  studyMaterialRating?: number;
  resultRating?: number;
  valueForMoneyRating?: number;
  supportRating?: number;
  
  // Rankings
  nationalRank?: number;
  stateRank?: number;
  cityRank?: number;
  categoryRank?: number;
  
  // Social Media
  facebook?: string;
  instagram?: string;
  youtube?: string;
  twitter?: string;
  linkedin?: string;
  telegram?: string;
  youtubeSubscribers?: number;
  
  // Status Flags
  isActive: boolean;
  isFeatured: boolean;
  isVerified: boolean;
  isPremium: boolean;
  verificationDate?: Date;
  verifiedBy?: string;
  
  // SEO
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  
  // Admin Notes
  adminNotes?: string;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

export interface CoachingCreationAttributes extends Optional<CoachingAttributes, 
  'id' | 'shortName' | 'tagline' | 'address' | 'landmark' | 'country' | 'pincode' | 
  'latitude' | 'longitude' | 'phone' | 'alternatePhone' | 'email' | 'website' |
  'description' | 'shortDescription' | 'highlights' | 'usps' | 'logo' | 'coverImage' |
  'gallery' | 'introVideo' | 'virtualTour' | 'establishedYear' | 'founderName' |
  'founderBackground' | 'examsCovered' | 'primaryExam' | 'coursesOffered' |
  'programDurations' | 'batchTypes' | 'batchSizes' | 'currentBatches' | 'upcomingBatches' |
  'hasOnlineClasses' | 'hasOfflineClasses' | 'hasHybridMode' | 'totalFaculty' |
  'seniorFaculty' | 'facultyFromIIT' | 'facultyFromAIIMS' | 'facultyFromIIM' |
  'facultyExperience' | 'starFaculty' | 'totalCenters' | 'centerLocations' |
  'classroomCapacity' | 'hasLibrary' | 'hasStudyRoom' | 'hasDoubtClearing' |
  'hasTestCenter' | 'hasHostel' | 'hasTransport' | 'hasCafeteria' | 'hasAC' | 'hasWifi' |
  'infrastructureHighlights' | 'feeRange' | 'averageFees' | 'minFees' | 'maxFees' |
  'feeStructure' | 'scholarshipAvailable' | 'scholarshipDetails' | 'emiAvailable' |
  'emiOptions' | 'totalSelections' | 'yearlySelections' | 'topRankers' | 'successRate' |
  'top100Count' | 'top1000Count' | 'airCount' | 'awards' | 'certifications' |
  'affiliations' | 'mediaFeatures' | 'hasStudyMaterial' | 'studyMaterialType' |
  'hasTestSeries' | 'testSeriesDetails' | 'hasDPP' | 'hasVideoLectures' | 'hasLiveClasses' |
  'hasMobileApp' | 'appDetails' | 'hasPersonalMentor' | 'hasPTM' | 'hasProgressTracking' |
  'hasCareerCounseling' | 'hasMotivationalSessions' | 'supportFeatures' | 'operatingHours' |
  'weekdayTimings' | 'weekendTimings' | 'is24x7' | 'overallRating' | 'totalReviews' |
  'facultyRating' | 'infrastructureRating' | 'studyMaterialRating' | 'resultRating' |
  'valueForMoneyRating' | 'supportRating' | 'nationalRank' | 'stateRank' | 'cityRank' |
  'categoryRank' | 'facebook' | 'instagram' | 'youtube' | 'twitter' | 'linkedin' |
  'telegram' | 'youtubeSubscribers' | 'isActive' | 'isFeatured' | 'isVerified' |
  'isPremium' | 'verificationDate' | 'verifiedBy' | 'metaTitle' | 'metaDescription' |
  'metaKeywords' | 'adminNotes' | 'createdAt' | 'updatedAt'
> {}

export class Coaching extends Model<CoachingAttributes, CoachingCreationAttributes> implements CoachingAttributes {
  public id!: string;
  public name!: string;
  public slug!: string;
  public shortName?: string;
  public tagline?: string;
  public type!: CoachingType;
  public category!: CoachingCategory;
  public address?: string;
  public landmark?: string;
  public city!: string;
  public state!: string;
  public country!: string;
  public pincode?: string;
  public latitude?: number;
  public longitude?: number;
  public phone?: string;
  public alternatePhone?: string;
  public email?: string;
  public website?: string;
  public description?: string;
  public shortDescription?: string;
  public highlights?: string[];
  public usps?: string[];
  public logo?: string;
  public coverImage?: string;
  public gallery?: string[];
  public introVideo?: string;
  public virtualTour?: string;
  public establishedYear?: number;
  public founderName?: string;
  public founderBackground?: string;
  public examsCovered?: string[];
  public primaryExam?: string;
  public coursesOffered?: string[];
  public programDurations?: object;
  public batchTypes?: BatchType[];
  public batchSizes?: object;
  public currentBatches?: number;
  public upcomingBatches?: object[];
  public courseMode!: CourseMode;
  public hasOnlineClasses!: boolean;
  public hasOfflineClasses!: boolean;
  public hasHybridMode!: boolean;
  public totalFaculty?: number;
  public seniorFaculty?: number;
  public facultyFromIIT?: number;
  public facultyFromAIIMS?: number;
  public facultyFromIIM?: number;
  public facultyExperience?: string;
  public starFaculty?: object[];
  public totalCenters?: number;
  public centerLocations?: string[];
  public classroomCapacity?: number;
  public hasLibrary!: boolean;
  public hasStudyRoom!: boolean;
  public hasDoubtClearing!: boolean;
  public hasTestCenter!: boolean;
  public hasHostel!: boolean;
  public hasTransport!: boolean;
  public hasCafeteria!: boolean;
  public hasAC!: boolean;
  public hasWifi!: boolean;
  public infrastructureHighlights?: string[];
  public feeRange?: string;
  public averageFees?: number;
  public minFees?: number;
  public maxFees?: number;
  public feeStructure?: object;
  public scholarshipAvailable!: boolean;
  public scholarshipDetails?: string;
  public emiAvailable!: boolean;
  public emiOptions?: string;
  public totalSelections?: number;
  public yearlySelections?: object;
  public topRankers?: object[];
  public successRate?: number;
  public top100Count?: number;
  public top1000Count?: number;
  public airCount?: number;
  public awards?: string[];
  public certifications?: string[];
  public affiliations?: string[];
  public mediaFeatures?: string[];
  public hasStudyMaterial!: boolean;
  public studyMaterialType?: string;
  public hasTestSeries!: boolean;
  public testSeriesDetails?: string;
  public hasDPP!: boolean;
  public hasVideoLectures!: boolean;
  public hasLiveClasses!: boolean;
  public hasMobileApp!: boolean;
  public appDetails?: string;
  public hasPersonalMentor!: boolean;
  public hasPTM!: boolean;
  public hasProgressTracking!: boolean;
  public hasCareerCounseling!: boolean;
  public hasMotivationalSessions!: boolean;
  public supportFeatures?: string[];
  public operatingHours?: string;
  public weekdayTimings?: string;
  public weekendTimings?: string;
  public is24x7?: boolean;
  public overallRating!: number;
  public totalReviews!: number;
  public facultyRating?: number;
  public infrastructureRating?: number;
  public studyMaterialRating?: number;
  public resultRating?: number;
  public valueForMoneyRating?: number;
  public supportRating?: number;
  public nationalRank?: number;
  public stateRank?: number;
  public cityRank?: number;
  public categoryRank?: number;
  public facebook?: string;
  public instagram?: string;
  public youtube?: string;
  public twitter?: string;
  public linkedin?: string;
  public telegram?: string;
  public youtubeSubscribers?: number;
  public isActive!: boolean;
  public isFeatured!: boolean;
  public isVerified!: boolean;
  public isPremium!: boolean;
  public verificationDate?: Date;
  public verifiedBy?: string;
  public metaTitle?: string;
  public metaDescription?: string;
  public metaKeywords?: string[];
  public adminNotes?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// ============================================
// COACHING COURSE MODEL
// ============================================
export interface CoachingCourseAttributes {
  id: string;
  coachingId: string;
  name: string;
  slug: string;
  examType: string; // JEE, NEET, UPSC, etc.
  duration: string; // "2 Years", "1 Year", "6 Months"
  durationMonths: number;
  mode: CourseMode;
  batchType: BatchType;
  description?: string;
  eligibility?: string;
  syllabus?: string[];
  features?: string[];
  schedule?: string;
  classesPerWeek?: number;
  hoursPerDay?: number;
  totalHours?: number;
  fees: number;
  discountedFees?: number;
  installmentAvailable: boolean;
  installmentDetails?: string;
  startDate?: Date;
  endDate?: Date;
  enrollmentOpen: boolean;
  seatsTotal?: number;
  seatsAvailable?: number;
  isPopular: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CoachingCourseCreationAttributes extends Optional<CoachingCourseAttributes,
  'id' | 'slug' | 'description' | 'eligibility' | 'syllabus' | 'features' | 'schedule' |
  'classesPerWeek' | 'hoursPerDay' | 'totalHours' | 'discountedFees' | 'installmentAvailable' |
  'installmentDetails' | 'startDate' | 'endDate' | 'enrollmentOpen' | 'seatsTotal' |
  'seatsAvailable' | 'isPopular' | 'isActive' | 'createdAt' | 'updatedAt'
> {}

export class CoachingCourse extends Model<CoachingCourseAttributes, CoachingCourseCreationAttributes> implements CoachingCourseAttributes {
  public id!: string;
  public coachingId!: string;
  public name!: string;
  public slug!: string;
  public examType!: string;
  public duration!: string;
  public durationMonths!: number;
  public mode!: CourseMode;
  public batchType!: BatchType;
  public description?: string;
  public eligibility?: string;
  public syllabus?: string[];
  public features?: string[];
  public schedule?: string;
  public classesPerWeek?: number;
  public hoursPerDay?: number;
  public totalHours?: number;
  public fees!: number;
  public discountedFees?: number;
  public installmentAvailable!: boolean;
  public installmentDetails?: string;
  public startDate?: Date;
  public endDate?: Date;
  public enrollmentOpen!: boolean;
  public seatsTotal?: number;
  public seatsAvailable?: number;
  public isPopular!: boolean;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// ============================================
// COACHING REVIEW MODEL
// ============================================
export interface CoachingReviewAttributes {
  id: string;
  coachingId: string;
  userId: string;
  courseId?: string;
  
  // Ratings (1-5)
  overallRating: number;
  facultyRating?: number;
  infrastructureRating?: number;
  studyMaterialRating?: number;
  resultRating?: number;
  valueForMoneyRating?: number;
  supportRating?: number;
  
  // Review Content
  title?: string;
  review: string;
  pros?: string[];
  cons?: string[];
  
  // User Info (cached)
  userName?: string;
  userPhoto?: string;
  courseEnrolled?: string;
  yearEnrolled?: number;
  examCleared?: string;
  rankAchieved?: string;
  
  // Verification
  isVerified: boolean;
  isApproved: boolean;
  isRejected: boolean;
  rejectionReason?: string;
  
  // Engagement
  helpfulCount: number;
  reportCount: number;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

export interface CoachingReviewCreationAttributes extends Optional<CoachingReviewAttributes,
  'id' | 'courseId' | 'facultyRating' | 'infrastructureRating' | 'studyMaterialRating' |
  'resultRating' | 'valueForMoneyRating' | 'supportRating' | 'title' | 'pros' | 'cons' |
  'userName' | 'userPhoto' | 'courseEnrolled' | 'yearEnrolled' | 'examCleared' |
  'rankAchieved' | 'isVerified' | 'isApproved' | 'isRejected' | 'rejectionReason' |
  'helpfulCount' | 'reportCount' | 'createdAt' | 'updatedAt'
> {}

export class CoachingReview extends Model<CoachingReviewAttributes, CoachingReviewCreationAttributes> implements CoachingReviewAttributes {
  public id!: string;
  public coachingId!: string;
  public userId!: string;
  public courseId?: string;
  public overallRating!: number;
  public facultyRating?: number;
  public infrastructureRating?: number;
  public studyMaterialRating?: number;
  public resultRating?: number;
  public valueForMoneyRating?: number;
  public supportRating?: number;
  public title?: string;
  public review!: string;
  public pros?: string[];
  public cons?: string[];
  public userName?: string;
  public userPhoto?: string;
  public courseEnrolled?: string;
  public yearEnrolled?: number;
  public examCleared?: string;
  public rankAchieved?: string;
  public isVerified!: boolean;
  public isApproved!: boolean;
  public isRejected!: boolean;
  public rejectionReason?: string;
  public helpfulCount!: number;
  public reportCount!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// ============================================
// SAVED COACHING MODEL (Wishlist)
// ============================================
export interface SavedCoachingAttributes {
  id: string;
  userId: string;
  coachingId: string;
  notes?: string;
  interestedCourse?: string;
  priority?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SavedCoachingCreationAttributes extends Optional<SavedCoachingAttributes,
  'id' | 'notes' | 'interestedCourse' | 'priority' | 'createdAt' | 'updatedAt'
> {}

export class SavedCoaching extends Model<SavedCoachingAttributes, SavedCoachingCreationAttributes> implements SavedCoachingAttributes {
  public id!: string;
  public userId!: string;
  public coachingId!: string;
  public notes?: string;
  public interestedCourse?: string;
  public priority?: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// ============================================
// MODEL INITIALIZATION
// ============================================
export function initCoachingModels(sequelize: Sequelize): void {
  // Initialize Coaching
  Coaching.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      shortName: {
        type: DataTypes.STRING(50),
        field: 'short_name',
      },
      tagline: {
        type: DataTypes.STRING(255),
      },
      type: {
        type: DataTypes.ENUM('iit_jee', 'neet', 'upsc', 'cat', 'gate', 'bank', 'ssc', 'state_psc', 'clat', 'nda', 'ca', 'cs', 'gmat', 'gre', 'ielts', 'toefl', 'class_11_12', 'class_9_10', 'foundation', 'multi_exam', 'other'),
        allowNull: false,
      },
      category: {
        type: DataTypes.ENUM('engineering', 'medical', 'civil_services', 'management', 'banking', 'law', 'defence', 'commerce', 'abroad_studies', 'school', 'competitive', 'skill_development', 'other'),
        allowNull: false,
      },
      address: {
        type: DataTypes.TEXT,
      },
      landmark: {
        type: DataTypes.STRING(255),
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
        defaultValue: 'India',
      },
      pincode: {
        type: DataTypes.STRING(10),
      },
      latitude: {
        type: DataTypes.DECIMAL(10, 8),
      },
      longitude: {
        type: DataTypes.DECIMAL(11, 8),
      },
      phone: {
        type: DataTypes.STRING(20),
      },
      alternatePhone: {
        type: DataTypes.STRING(20),
        field: 'alternate_phone',
      },
      email: {
        type: DataTypes.STRING(255),
      },
      website: {
        type: DataTypes.STRING(255),
      },
      description: {
        type: DataTypes.TEXT,
      },
      shortDescription: {
        type: DataTypes.STRING(500),
        field: 'short_description',
      },
      highlights: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      usps: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      logo: {
        type: DataTypes.STRING(500),
      },
      coverImage: {
        type: DataTypes.STRING(500),
        field: 'cover_image',
      },
      gallery: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      introVideo: {
        type: DataTypes.STRING(500),
        field: 'intro_video',
      },
      virtualTour: {
        type: DataTypes.STRING(500),
        field: 'virtual_tour',
      },
      establishedYear: {
        type: DataTypes.INTEGER,
        field: 'established_year',
      },
      founderName: {
        type: DataTypes.STRING(255),
        field: 'founder_name',
      },
      founderBackground: {
        type: DataTypes.TEXT,
        field: 'founder_background',
      },
      examsCovered: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'exams_covered',
      },
      primaryExam: {
        type: DataTypes.STRING(100),
        field: 'primary_exam',
      },
      coursesOffered: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'courses_offered',
      },
      programDurations: {
        type: DataTypes.JSONB,
        defaultValue: {},
        field: 'program_durations',
      },
      batchTypes: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'batch_types',
      },
      batchSizes: {
        type: DataTypes.JSONB,
        defaultValue: {},
        field: 'batch_sizes',
      },
      currentBatches: {
        type: DataTypes.INTEGER,
        field: 'current_batches',
      },
      upcomingBatches: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'upcoming_batches',
      },
      courseMode: {
        type: DataTypes.ENUM('offline', 'online', 'hybrid'),
        defaultValue: 'offline',
        field: 'course_mode',
      },
      hasOnlineClasses: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_online_classes',
      },
      hasOfflineClasses: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'has_offline_classes',
      },
      hasHybridMode: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_hybrid_mode',
      },
      totalFaculty: {
        type: DataTypes.INTEGER,
        field: 'total_faculty',
      },
      seniorFaculty: {
        type: DataTypes.INTEGER,
        field: 'senior_faculty',
      },
      facultyFromIIT: {
        type: DataTypes.INTEGER,
        field: 'faculty_from_iit',
      },
      facultyFromAIIMS: {
        type: DataTypes.INTEGER,
        field: 'faculty_from_aiims',
      },
      facultyFromIIM: {
        type: DataTypes.INTEGER,
        field: 'faculty_from_iim',
      },
      facultyExperience: {
        type: DataTypes.STRING(100),
        field: 'faculty_experience',
      },
      starFaculty: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'star_faculty',
      },
      totalCenters: {
        type: DataTypes.INTEGER,
        field: 'total_centers',
      },
      centerLocations: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'center_locations',
      },
      classroomCapacity: {
        type: DataTypes.INTEGER,
        field: 'classroom_capacity',
      },
      hasLibrary: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_library',
      },
      hasStudyRoom: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_study_room',
      },
      hasDoubtClearing: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'has_doubt_clearing',
      },
      hasTestCenter: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_test_center',
      },
      hasHostel: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_hostel',
      },
      hasTransport: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_transport',
      },
      hasCafeteria: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_cafeteria',
      },
      hasAC: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_ac',
      },
      hasWifi: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_wifi',
      },
      infrastructureHighlights: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'infrastructure_highlights',
      },
      feeRange: {
        type: DataTypes.STRING(100),
        field: 'fee_range',
      },
      averageFees: {
        type: DataTypes.INTEGER,
        field: 'average_fees',
      },
      minFees: {
        type: DataTypes.INTEGER,
        field: 'min_fees',
      },
      maxFees: {
        type: DataTypes.INTEGER,
        field: 'max_fees',
      },
      feeStructure: {
        type: DataTypes.JSONB,
        defaultValue: {},
        field: 'fee_structure',
      },
      scholarshipAvailable: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'scholarship_available',
      },
      scholarshipDetails: {
        type: DataTypes.TEXT,
        field: 'scholarship_details',
      },
      emiAvailable: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'emi_available',
      },
      emiOptions: {
        type: DataTypes.TEXT,
        field: 'emi_options',
      },
      totalSelections: {
        type: DataTypes.INTEGER,
        field: 'total_selections',
      },
      yearlySelections: {
        type: DataTypes.JSONB,
        defaultValue: {},
        field: 'yearly_selections',
      },
      topRankers: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'top_rankers',
      },
      successRate: {
        type: DataTypes.DECIMAL(5, 2),
        field: 'success_rate',
      },
      top100Count: {
        type: DataTypes.INTEGER,
        field: 'top_100_count',
      },
      top1000Count: {
        type: DataTypes.INTEGER,
        field: 'top_1000_count',
      },
      airCount: {
        type: DataTypes.INTEGER,
        field: 'air_count',
      },
      awards: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      certifications: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      affiliations: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      mediaFeatures: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'media_features',
      },
      hasStudyMaterial: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'has_study_material',
      },
      studyMaterialType: {
        type: DataTypes.STRING(100),
        field: 'study_material_type',
      },
      hasTestSeries: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'has_test_series',
      },
      testSeriesDetails: {
        type: DataTypes.TEXT,
        field: 'test_series_details',
      },
      hasDPP: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_dpp',
      },
      hasVideoLectures: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_video_lectures',
      },
      hasLiveClasses: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_live_classes',
      },
      hasMobileApp: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_mobile_app',
      },
      appDetails: {
        type: DataTypes.TEXT,
        field: 'app_details',
      },
      hasPersonalMentor: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_personal_mentor',
      },
      hasPTM: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_ptm',
      },
      hasProgressTracking: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_progress_tracking',
      },
      hasCareerCounseling: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_career_counseling',
      },
      hasMotivationalSessions: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_motivational_sessions',
      },
      supportFeatures: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'support_features',
      },
      operatingHours: {
        type: DataTypes.STRING(100),
        field: 'operating_hours',
      },
      weekdayTimings: {
        type: DataTypes.STRING(100),
        field: 'weekday_timings',
      },
      weekendTimings: {
        type: DataTypes.STRING(100),
        field: 'weekend_timings',
      },
      is24x7: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_24x7',
      },
      overallRating: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0,
        field: 'overall_rating',
      },
      totalReviews: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'total_reviews',
      },
      facultyRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'faculty_rating',
      },
      infrastructureRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'infrastructure_rating',
      },
      studyMaterialRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'study_material_rating',
      },
      resultRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'result_rating',
      },
      valueForMoneyRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'value_for_money_rating',
      },
      supportRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'support_rating',
      },
      nationalRank: {
        type: DataTypes.INTEGER,
        field: 'national_rank',
      },
      stateRank: {
        type: DataTypes.INTEGER,
        field: 'state_rank',
      },
      cityRank: {
        type: DataTypes.INTEGER,
        field: 'city_rank',
      },
      categoryRank: {
        type: DataTypes.INTEGER,
        field: 'category_rank',
      },
      facebook: {
        type: DataTypes.STRING(255),
      },
      instagram: {
        type: DataTypes.STRING(255),
      },
      youtube: {
        type: DataTypes.STRING(255),
      },
      twitter: {
        type: DataTypes.STRING(255),
      },
      linkedin: {
        type: DataTypes.STRING(255),
      },
      telegram: {
        type: DataTypes.STRING(255),
      },
      youtubeSubscribers: {
        type: DataTypes.INTEGER,
        field: 'youtube_subscribers',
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
      isPremium: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_premium',
      },
      verificationDate: {
        type: DataTypes.DATE,
        field: 'verification_date',
      },
      verifiedBy: {
        type: DataTypes.STRING(255),
        field: 'verified_by',
      },
      metaTitle: {
        type: DataTypes.STRING(255),
        field: 'meta_title',
      },
      metaDescription: {
        type: DataTypes.TEXT,
        field: 'meta_description',
      },
      metaKeywords: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'meta_keywords',
      },
      adminNotes: {
        type: DataTypes.TEXT,
        field: 'admin_notes',
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
      },
    },
    {
      sequelize,
      tableName: 'coaching_institutes',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['slug'], unique: true },
        { fields: ['type'] },
        { fields: ['category'] },
        { fields: ['city'] },
        { fields: ['state'] },
        { fields: ['is_active'] },
        { fields: ['is_featured'] },
        { fields: ['is_verified'] },
        { fields: ['overall_rating'] },
        { fields: ['national_rank'] },
        { fields: ['primary_exam'] },
      ],
    }
  );

  // Initialize CoachingCourse
  CoachingCourse.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      coachingId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'coaching_id',
        references: {
          model: 'coaching_institutes',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      examType: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'exam_type',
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
      mode: {
        type: DataTypes.ENUM('offline', 'online', 'hybrid'),
        defaultValue: 'offline',
      },
      batchType: {
        type: DataTypes.ENUM('regular', 'weekend', 'crash', 'intensive', 'correspondence', 'test_series'),
        defaultValue: 'regular',
        field: 'batch_type',
      },
      description: {
        type: DataTypes.TEXT,
      },
      eligibility: {
        type: DataTypes.TEXT,
      },
      syllabus: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      features: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      schedule: {
        type: DataTypes.STRING(255),
      },
      classesPerWeek: {
        type: DataTypes.INTEGER,
        field: 'classes_per_week',
      },
      hoursPerDay: {
        type: DataTypes.DECIMAL(4, 2),
        field: 'hours_per_day',
      },
      totalHours: {
        type: DataTypes.INTEGER,
        field: 'total_hours',
      },
      fees: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      discountedFees: {
        type: DataTypes.INTEGER,
        field: 'discounted_fees',
      },
      installmentAvailable: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'installment_available',
      },
      installmentDetails: {
        type: DataTypes.TEXT,
        field: 'installment_details',
      },
      startDate: {
        type: DataTypes.DATEONLY,
        field: 'start_date',
      },
      endDate: {
        type: DataTypes.DATEONLY,
        field: 'end_date',
      },
      enrollmentOpen: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'enrollment_open',
      },
      seatsTotal: {
        type: DataTypes.INTEGER,
        field: 'seats_total',
      },
      seatsAvailable: {
        type: DataTypes.INTEGER,
        field: 'seats_available',
      },
      isPopular: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_popular',
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active',
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
      },
    },
    {
      sequelize,
      tableName: 'coaching_courses',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['coaching_id'] },
        { fields: ['exam_type'] },
        { fields: ['mode'] },
        { fields: ['is_active'] },
        { fields: ['enrollment_open'] },
      ],
    }
  );

  // Initialize CoachingReview
  CoachingReview.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      coachingId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'coaching_id',
        references: {
          model: 'coaching_institutes',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      courseId: {
        type: DataTypes.UUID,
        field: 'course_id',
        references: {
          model: 'coaching_courses',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      overallRating: {
        type: DataTypes.DECIMAL(3, 2),
        allowNull: false,
        field: 'overall_rating',
      },
      facultyRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'faculty_rating',
      },
      infrastructureRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'infrastructure_rating',
      },
      studyMaterialRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'study_material_rating',
      },
      resultRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'result_rating',
      },
      valueForMoneyRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'value_for_money_rating',
      },
      supportRating: {
        type: DataTypes.DECIMAL(3, 2),
        field: 'support_rating',
      },
      title: {
        type: DataTypes.STRING(255),
      },
      review: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      pros: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      cons: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      userName: {
        type: DataTypes.STRING(255),
        field: 'user_name',
      },
      userPhoto: {
        type: DataTypes.STRING(500),
        field: 'user_photo',
      },
      courseEnrolled: {
        type: DataTypes.STRING(255),
        field: 'course_enrolled',
      },
      yearEnrolled: {
        type: DataTypes.INTEGER,
        field: 'year_enrolled',
      },
      examCleared: {
        type: DataTypes.STRING(100),
        field: 'exam_cleared',
      },
      rankAchieved: {
        type: DataTypes.STRING(50),
        field: 'rank_achieved',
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
      isRejected: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_rejected',
      },
      rejectionReason: {
        type: DataTypes.TEXT,
        field: 'rejection_reason',
      },
      helpfulCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'helpful_count',
      },
      reportCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'report_count',
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
      },
    },
    {
      sequelize,
      tableName: 'coaching_reviews',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['coaching_id'] },
        { fields: ['user_id'] },
        { fields: ['is_approved'] },
        { fields: ['overall_rating'] },
      ],
    }
  );

  // Initialize SavedCoaching
  SavedCoaching.init(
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
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      coachingId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'coaching_id',
        references: {
          model: 'coaching_institutes',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      notes: {
        type: DataTypes.TEXT,
      },
      interestedCourse: {
        type: DataTypes.STRING(255),
        field: 'interested_course',
      },
      priority: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
      },
    },
    {
      sequelize,
      tableName: 'saved_coachings',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['user_id', 'coaching_id'], unique: true },
      ],
    }
  );

  // Define associations
  Coaching.hasMany(CoachingCourse, { foreignKey: 'coachingId', as: 'courses' });
  CoachingCourse.belongsTo(Coaching, { foreignKey: 'coachingId', as: 'coaching' });

  Coaching.hasMany(CoachingReview, { foreignKey: 'coachingId', as: 'reviews' });
  CoachingReview.belongsTo(Coaching, { foreignKey: 'coachingId', as: 'coaching' });

  Coaching.hasMany(SavedCoaching, { foreignKey: 'coachingId', as: 'savedBy' });
  SavedCoaching.belongsTo(Coaching, { foreignKey: 'coachingId', as: 'coaching' });
}
