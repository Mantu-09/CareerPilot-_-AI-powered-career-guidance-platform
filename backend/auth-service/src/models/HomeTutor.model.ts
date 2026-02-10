/**
 * Home Tutor Model
 * 
 * For students/teachers who want to provide home tuition services
 * Requires admin verification before appearing in search results
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Verification status enum
export enum VerificationStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended'
}

// Tutor type enum
export enum TutorType {
  STUDENT = 'student',           // College student earning extra
  PROFESSIONAL = 'professional', // Full-time tutor
  RETIRED = 'retired',           // Retired teacher
  HOMEMAKER = 'homemaker',       // Housewife with teaching skills
  WORKING = 'working'            // Working professional (part-time)
}

// Gender enum
export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other'
}

interface HomeTutorAttributes {
  id: string;
  user_id: string;
  
  // Personal Information
  full_name: string;
  email: string;
  phone: string;
  alternate_phone?: string;
  gender: Gender;
  date_of_birth?: Date;
  profile_image?: string;
  
  // Tutor Type & Background
  tutor_type: TutorType;
  current_occupation?: string;    // e.g., "B.Tech 3rd Year", "Retired School Teacher"
  institution_name?: string;      // College/School name
  
  // Location Details
  city: string;
  state: string;
  area: string;                   // Specific area/locality
  pincode: string;
  full_address?: string;
  latitude?: number;
  longitude?: number;
  service_radius_km: number;      // How far willing to travel (default: 5km)
  
  // Teaching Information
  subjects: string;               // JSON array of subjects
  classes: string;                // JSON array of class levels (1-12, competitive exams)
  boards: string;                 // JSON array: CBSE, ICSE, State Board, etc.
  languages: string;              // JSON array: Hindi, English, etc.
  experience_years: number;
  total_students_taught: number;
  
  // Qualifications
  highest_qualification: string;  // B.Tech, M.Sc, B.Ed, etc.
  qualification_details?: string; // Additional details
  specializations?: string;       // JSON array of special skills
  achievements?: string;          // Notable achievements
  
  // Documents (for verification)
  id_proof_type?: string;         // Aadhar, PAN, etc.
  id_proof_number?: string;
  id_proof_image?: string;
  education_proof_image?: string;
  address_proof_image?: string;
  
  // Fees & Availability
  hourly_rate: number;
  monthly_rate?: number;
  is_negotiable: boolean;
  demo_class_free: boolean;       // Offers free demo class?
  available_days: string;         // JSON array: ["monday", "tuesday", ...]
  available_time_slots: string;   // JSON: {"morning": true, "afternoon": false, ...}
  max_students: number;           // Maximum students willing to take
  current_students: number;       // Current number of students
  
  // Profile
  bio: string;
  teaching_methodology?: string;
  why_choose_me?: string;
  
  // Verification
  verification_status: VerificationStatus;
  verified_at?: Date;
  verified_by?: string;
  rejection_reason?: string;
  admin_notes?: string;
  
  // Ratings & Reviews
  rating: number;
  total_reviews: number;
  
  // Activity
  is_active: boolean;
  is_available: boolean;          // Currently accepting students?
  last_active_at?: Date;
  profile_views: number;
  contact_requests: number;
  
  // Timestamps
  created_at: Date;
  updated_at: Date;
}

interface HomeTutorCreationAttributes extends Optional<HomeTutorAttributes, 
  'id' | 'alternate_phone' | 'date_of_birth' | 'profile_image' | 'current_occupation' | 
  'institution_name' | 'full_address' | 'latitude' | 'longitude' | 'service_radius_km' |
  'total_students_taught' | 'qualification_details' | 'specializations' | 'achievements' |
  'id_proof_type' | 'id_proof_number' | 'id_proof_image' | 'education_proof_image' | 
  'address_proof_image' | 'monthly_rate' | 'is_negotiable' | 'demo_class_free' |
  'max_students' | 'current_students' | 'teaching_methodology' | 'why_choose_me' |
  'verification_status' | 'verified_at' | 'verified_by' | 'rejection_reason' | 'admin_notes' |
  'rating' | 'total_reviews' | 'is_active' | 'is_available' | 'last_active_at' |
  'profile_views' | 'contact_requests' | 'created_at' | 'updated_at'
> {}

class HomeTutor extends Model<HomeTutorAttributes, HomeTutorCreationAttributes> implements HomeTutorAttributes {
  public id!: string;
  public user_id!: string;
  
  public full_name!: string;
  public email!: string;
  public phone!: string;
  public alternate_phone?: string;
  public gender!: Gender;
  public date_of_birth?: Date;
  public profile_image?: string;
  
  public tutor_type!: TutorType;
  public current_occupation?: string;
  public institution_name?: string;
  
  public city!: string;
  public state!: string;
  public area!: string;
  public pincode!: string;
  public full_address?: string;
  public latitude?: number;
  public longitude?: number;
  public service_radius_km!: number;
  
  public subjects!: string;
  public classes!: string;
  public boards!: string;
  public languages!: string;
  public experience_years!: number;
  public total_students_taught!: number;
  
  public highest_qualification!: string;
  public qualification_details?: string;
  public specializations?: string;
  public achievements?: string;
  
  public id_proof_type?: string;
  public id_proof_number?: string;
  public id_proof_image?: string;
  public education_proof_image?: string;
  public address_proof_image?: string;
  
  public hourly_rate!: number;
  public monthly_rate?: number;
  public is_negotiable!: boolean;
  public demo_class_free!: boolean;
  public available_days!: string;
  public available_time_slots!: string;
  public max_students!: number;
  public current_students!: number;
  
  public bio!: string;
  public teaching_methodology?: string;
  public why_choose_me?: string;
  
  public verification_status!: VerificationStatus;
  public verified_at?: Date;
  public verified_by?: string;
  public rejection_reason?: string;
  public admin_notes?: string;
  
  public rating!: number;
  public total_reviews!: number;
  
  public is_active!: boolean;
  public is_available!: boolean;
  public last_active_at?: Date;
  public profile_views!: number;
  public contact_requests!: number;
  
  public created_at!: Date;
  public updated_at!: Date;
}

HomeTutor.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },
    
    // Personal Information
    full_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    alternate_phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    gender: {
      type: DataTypes.ENUM(...Object.values(Gender)),
      allowNull: false,
    },
    date_of_birth: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    profile_image: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    
    // Tutor Type & Background
    tutor_type: {
      type: DataTypes.ENUM(...Object.values(TutorType)),
      allowNull: false,
    },
    current_occupation: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    institution_name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    
    // Location Details
    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    area: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    full_address: {
      type: DataTypes.TEXT,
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
    service_radius_km: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 5,
    },
    
    // Teaching Information
    subjects: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON array of subjects',
    },
    classes: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON array of class levels',
    },
    boards: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON array: CBSE, ICSE, State Board',
    },
    languages: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON array of teaching languages',
    },
    experience_years: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    total_students_taught: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    
    // Qualifications
    highest_qualification: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    qualification_details: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    specializations: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of specializations',
    },
    achievements: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    
    // Documents
    id_proof_type: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    id_proof_number: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    id_proof_image: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    education_proof_image: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    address_proof_image: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    
    // Fees & Availability
    hourly_rate: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    monthly_rate: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    is_negotiable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    demo_class_free: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    available_days: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON array of available days',
    },
    available_time_slots: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'JSON object with time slot availability',
    },
    max_students: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10,
    },
    current_students: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    
    // Profile
    bio: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    teaching_methodology: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    why_choose_me: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    
    // Verification
    verification_status: {
      type: DataTypes.ENUM(...Object.values(VerificationStatus)),
      allowNull: false,
      defaultValue: VerificationStatus.PENDING,
    },
    verified_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    verified_by: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    admin_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    
    // Ratings
    rating: {
      type: DataTypes.DECIMAL(2, 1),
      allowNull: false,
      defaultValue: 0,
    },
    total_reviews: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    
    // Activity
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    is_available: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    last_active_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    profile_views: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    contact_requests: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    
    // Timestamps
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'home_tutors',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['user_id'], unique: true },
      { fields: ['verification_status'] },
      { fields: ['city'] },
      { fields: ['state'] },
      { fields: ['pincode'] },
      { fields: ['is_active', 'is_available', 'verification_status'] },
    ],
  }
);

export default HomeTutor;
