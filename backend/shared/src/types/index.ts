/**
 * User Role Enumeration
 */
export enum UserRole {
  STUDENT = 'student',
  PARENT = 'parent',
  COUNSELOR = 'counselor',
  ADMIN = 'admin',
  SCHOOL_ADMIN = 'school_admin',
  MENTOR = 'mentor',
  PG_OWNER = 'pg_owner',
  TEACHER = 'teacher'
}

/**
 * User Status
 */
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification'
}

/**
 * Subscription Tier
 */
export enum SubscriptionTier {
  FREE = 'free',
  PREMIUM = 'premium',
  PRO = 'pro'
}

/**
 * User Base Interface
 */
export interface IUser {
  id: string;
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

/**
 * Student Profile Interface
 */
export interface IStudentProfile {
  userId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  currentClass: number; // 10, 11, 12, or college year
  currentEducation: string; // "Class 10", "Class 12 Science", "B.Tech 1st Year"
  schoolName: string;
  city: string;
  state: string;
  language: string[]; // Preferred languages
  parentId?: string; // Link to parent account
  aadhaarNumber?: string; // Encrypted
  aadhaarVerified: boolean;
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt?: Date;
  profilePicture?: string;
  onboardingCompleted: boolean;
  assessmentCompleted: boolean;
}

/**
 * Parent Profile Interface
 */
export interface IParentProfile {
  userId: string;
  firstName: string;
  lastName: string;
  linkedStudents: string[]; // Array of student user IDs
  occupation?: string;
  annualIncome?: string;
  city: string;
  state: string;
}

/**
 * Counselor Profile Interface
 */
export interface ICounselorProfile {
  userId: string;
  firstName: string;
  lastName: string;
  qualifications: string[];
  specializations: string[]; // e.g., "Engineering", "Medical", "Arts"
  experience: number; // years
  verified: boolean;
  rating: number;
  sessionsCompleted: number;
  hourlyRate?: number;
  availability: {
    days: string[];
    timeSlots: string[];
  };
}

/**
 * Assessment Types
 */
export enum AssessmentType {
  BIG_FIVE = 'big_five',
  HOLLAND_CODE = 'holland_code',
  APTITUDE_QUANTITATIVE = 'aptitude_quantitative',
  APTITUDE_LOGICAL = 'aptitude_logical',
  APTITUDE_VERBAL = 'aptitude_verbal',
  APTITUDE_SPATIAL = 'aptitude_spatial'
}

/**
 * Assessment Result Interface
 */
export interface IAssessmentResult {
  id: string;
  userId: string;
  assessmentType: AssessmentType;
  responses: Record<string, any>;
  scores: Record<string, number>;
  completedAt: Date;
  timeTaken: number; // seconds
}

/**
 * Career Recommendation Interface
 */
export interface ICareerRecommendation {
  id: string;
  userId: string;
  careers: {
    name: string;
    category: string;
    fitScore: number; // 0-100
    reasoning: string;
    requiredEducation: string[];
    requiredSkills: string[];
    averageSalary: {
      min: number;
      max: number;
      currency: string;
    };
    jobMarketOutlook: string;
    growthRate: string;
  }[];
  generatedAt: Date;
  modelVersion: string;
}

/**
 * College Interface
 */
export interface ICollege {
  id: string;
  name: string;
  shortName: string;
  type: 'government' | 'private' | 'deemed';
  affiliation: string; // "AICTE", "UGC", etc.
  state: string;
  city: string;
  address: string;
  website?: string;
  ranking: {
    nirf?: number;
    nba?: string;
    naac?: string;
  };
  courses: ICourse[];
  facilities: string[];
  placementData?: {
    year: number;
    averagePackage: number;
    highestPackage: number;
    placementPercentage: number;
    topRecruiters: string[];
  };
  verified: boolean;
  lastUpdated: Date;
}

/**
 * Course Interface
 */
export interface ICourse {
  id: string;
  collegeId: string;
  name: string;
  degree: string; // "B.Tech", "B.Sc", "M.Tech", etc.
  branch: string; // "Computer Science", "Mechanical", etc.
  duration: number; // years
  fees: {
    total: number;
    perYear: number;
    currency: string;
  };
  seats: {
    total: number;
    available?: number;
  };
  cutoff?: {
    year: number;
    exam: string; // "JEE Main", "NEET", etc.
    category: string;
    rank?: number;
    percentile?: number;
  }[];
  eligibility: string[];
}

/**
 * Application Status
 */
export enum ApplicationStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  WAITLISTED = 'waitlisted'
}

/**
 * College Application Interface
 */
export interface IApplication {
  id: string;
  userId: string;
  collegeId: string;
  courseId: string;
  status: ApplicationStatus;
  submittedAt?: Date;
  documents: {
    type: string;
    url: string;
    verified: boolean;
  }[];
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentId?: string;
  deadline: Date;
}

/**
 * Coaching Institute Interface
 */
export interface ICoachingInstitute {
  id: string;
  name: string;
  type: string; // "JEE", "NEET", "CA", etc.
  city: string;
  state: string;
  address: string;
  courses: {
    name: string;
    duration: string;
    fees: number;
    batchSize: number;
  }[];
  successRate?: number;
  verified: boolean;
  rating: number;
  reviews: number;
}

/**
 * Notification Type
 */
export enum NotificationType {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  IN_APP = 'in_app'
}

/**
 * Notification Interface
 */
export interface INotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  sentAt: Date;
}

/**
 * Analytics Event Interface
 */
export interface IAnalyticsEvent {
  userId: string;
  eventName: string;
  properties: Record<string, any>;
  timestamp: Date;
}
