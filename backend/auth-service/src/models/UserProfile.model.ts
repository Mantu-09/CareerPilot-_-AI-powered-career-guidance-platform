import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Exam Score Interface
 */
interface ExamScore {
  name: string;
  score?: number;
  percentile?: number;
  rank?: number;
  year?: number;
}

/**
 * Language Proficiency Interface
 */
interface LanguageProficiency {
  language: string;
  proficiency: 'basic' | 'intermediate' | 'fluent' | 'native';
}

/**
 * UserProfile Attributes Interface - Extended for AI-Powered Guidance
 */
interface UserProfileAttributes {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  avatarUrl?: string;
  coverPhotoUrl?: string;
  city?: string;
  state?: string;
  country: string;
  pincode?: string;
  currentClass?: string;
  schoolCollege?: string;
  stream?: string;
  targetExams?: string; // JSON array as string
  interests?: string; // JSON array as string
  
  // Profile Completion
  profileCompleted: boolean;
  profileCompletionPercentage: number;
  
  // Educational Background
  educationLevel?: string; // '10th', '11th', '12th', 'graduation', 'postgraduation'
  board?: string; // CBSE, ICSE, State Board
  percentage10th?: number;
  percentage12th?: number;
  graduationCgpa?: number;
  graduationField?: string;
  graduationYear?: number;
  postgraduationField?: string;
  postgraduationCgpa?: number;
  
  // Subject & Academic Strengths
  strongSubjects?: string; // JSON array
  weakSubjects?: string; // JSON array
  favoriteSubjects?: string; // JSON array
  learningStyle?: 'visual' | 'auditory' | 'kinesthetic' | 'reading_writing';
  
  // Career Aspirations
  careerGoals?: string;
  preferredCareers?: string; // JSON array
  dreamCompanies?: string; // JSON array
  workPreference?: 'remote' | 'office' | 'hybrid' | 'field';
  preferredJobLocations?: string; // JSON array
  
  // Competitive Exams
  examsAppeared?: string; // JSON array with scores
  examsPreparing?: string; // JSON array
  examPreparationDuration?: string;
  
  // Skills & Extracurriculars
  technicalSkills?: string; // JSON array
  softSkills?: string; // JSON array
  languagesKnown?: string; // JSON array with proficiency
  hobbies?: string; // JSON array
  extracurricularActivities?: string; // JSON array
  achievements?: string; // JSON array
  certifications?: string; // JSON array
  
  // Personal & Background
  category?: 'General' | 'OBC' | 'SC' | 'ST' | 'EWS';
  isPwd?: boolean;
  familyIncomeRange?: string;
  parentOccupation?: string;
  parentEducation?: string;
  
  // Financial Preferences
  budgetForEducation?: string;
  needScholarship?: boolean;
  needEducationLoan?: boolean;
  canRelocate?: boolean;
  
  // Personality (from assessments)
  personalityType?: string; // MBTI
  hollandCode?: string; // RIASEC
  bigFiveScores?: string; // JSON object
  
  // AI Guidance Preferences
  guidanceAreas?: string; // JSON array
  communicationPreference?: 'detailed' | 'concise' | 'visual';
  mentorshipNeeded?: boolean;
  
  // Metadata
  lastProfileUpdate?: Date;
  onboardingCompleted: boolean;
  onboardingStep: number;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserProfileCreationAttributes extends Optional<UserProfileAttributes, 'id' | 'createdAt' | 'updatedAt' | 'profileCompleted' | 'profileCompletionPercentage' | 'onboardingCompleted' | 'onboardingStep'> {}

/**
 * UserProfile Model - Extended for AI-Powered Career Guidance
 */
class UserProfile extends Model<UserProfileAttributes, UserProfileCreationAttributes> implements UserProfileAttributes {
  public id!: string;
  public userId!: string;
  public firstName!: string;
  public lastName!: string;
  public dateOfBirth?: Date;
  public gender?: 'male' | 'female' | 'other';
  public avatarUrl?: string;
  public coverPhotoUrl?: string;
  public city?: string;
  public state?: string;
  public country!: string;
  public pincode?: string;
  public currentClass?: string;
  public schoolCollege?: string;
  public stream?: string;
  public targetExams?: string;
  public interests?: string;
  
  // Profile Completion
  public profileCompleted!: boolean;
  public profileCompletionPercentage!: number;
  
  // Educational Background
  public educationLevel?: string;
  public board?: string;
  public percentage10th?: number;
  public percentage12th?: number;
  public graduationCgpa?: number;
  public graduationField?: string;
  public graduationYear?: number;
  public postgraduationField?: string;
  public postgraduationCgpa?: number;
  
  // Subject & Academic Strengths
  public strongSubjects?: string;
  public weakSubjects?: string;
  public favoriteSubjects?: string;
  public learningStyle?: 'visual' | 'auditory' | 'kinesthetic' | 'reading_writing';
  
  // Career Aspirations
  public careerGoals?: string;
  public preferredCareers?: string;
  public dreamCompanies?: string;
  public workPreference?: 'remote' | 'office' | 'hybrid' | 'field';
  public preferredJobLocations?: string;
  
  // Competitive Exams
  public examsAppeared?: string;
  public examsPreparing?: string;
  public examPreparationDuration?: string;
  
  // Skills & Extracurriculars
  public technicalSkills?: string;
  public softSkills?: string;
  public languagesKnown?: string;
  public hobbies?: string;
  public extracurricularActivities?: string;
  public achievements?: string;
  public certifications?: string;
  
  // Personal & Background
  public category?: 'General' | 'OBC' | 'SC' | 'ST' | 'EWS';
  public isPwd?: boolean;
  public familyIncomeRange?: string;
  public parentOccupation?: string;
  public parentEducation?: string;
  
  // Financial Preferences
  public budgetForEducation?: string;
  public needScholarship?: boolean;
  public needEducationLoan?: boolean;
  public canRelocate?: boolean;
  
  // Personality
  public personalityType?: string;
  public hollandCode?: string;
  public bigFiveScores?: string;
  
  // AI Guidance Preferences
  public guidanceAreas?: string;
  public communicationPreference?: 'detailed' | 'concise' | 'visual';
  public mentorshipNeeded?: boolean;
  
  // Metadata
  public lastProfileUpdate?: Date;
  public onboardingCompleted!: boolean;
  public onboardingStep!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  /**
   * Get full name
   */
  public get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  /**
   * Get target exams as array
   */
  public getTargetExams(): string[] {
    if (!this.targetExams) return [];
    try {
      return JSON.parse(this.targetExams);
    } catch {
      return [];
    }
  }

  /**
   * Get interests as array
   */
  public getInterests(): string[] {
    if (!this.interests) return [];
    try {
      return JSON.parse(this.interests);
    } catch {
      return [];
    }
  }

  /**
   * Get JSON field as array
   */
  public getJsonArray(field: string): string[] {
    const value = (this as any)[field];
    if (!value) return [];
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  }

  /**
   * Get JSON field as object
   */
  public getJsonObject(field: string): Record<string, any> {
    const value = (this as any)[field];
    if (!value) return {};
    try {
      return JSON.parse(value);
    } catch {
      return {};
    }
  }

  /**
   * Get profile for AI context
   */
  public getAIContext(): Record<string, any> {
    return {
      name: this.fullName,
      educationLevel: this.educationLevel || this.currentClass,
      stream: this.stream,
      school: this.schoolCollege,
      location: `${this.city}, ${this.state}`,
      strongSubjects: this.getJsonArray('strongSubjects'),
      weakSubjects: this.getJsonArray('weakSubjects'),
      interests: this.getInterests(),
      targetExams: this.getTargetExams(),
      careerGoals: this.careerGoals,
      preferredCareers: this.getJsonArray('preferredCareers'),
      academicScores: {
        class10: this.percentage10th,
        class12: this.percentage12th,
        graduation: this.graduationCgpa,
      },
      examsAppeared: this.getJsonArray('examsAppeared'),
      skills: {
        technical: this.getJsonArray('technicalSkills'),
        soft: this.getJsonArray('softSkills'),
      },
      personality: {
        type: this.personalityType,
        hollandCode: this.hollandCode,
        bigFive: this.getJsonObject('bigFiveScores'),
      },
      preferences: {
        budget: this.budgetForEducation,
        needScholarship: this.needScholarship,
        canRelocate: this.canRelocate,
        workPreference: this.workPreference,
      },
      guidanceAreas: this.getJsonArray('guidanceAreas'),
      category: this.category,
    };
  }
}

/**
 * Initialize UserProfile Model with Extended Fields
 */
UserProfile.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'user_id',
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'first_name',
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'last_name',
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'date_of_birth',
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true,
    },
    avatarUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'avatar_url',
    },
    coverPhotoUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'cover_photo_url',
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
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    currentClass: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'current_class',
    },
    schoolCollege: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'school_college',
    },
    stream: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    targetExams: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'target_exams',
    },
    interests: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    
    // Profile Completion
    profileCompleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'profile_completed',
    },
    profileCompletionPercentage: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'profile_completion_percentage',
    },
    
    // Educational Background
    educationLevel: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'education_level',
    },
    board: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    percentage10th: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'percentage_10th',
    },
    percentage12th: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'percentage_12th',
    },
    graduationCgpa: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: true,
      field: 'graduation_cgpa',
    },
    graduationField: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'graduation_field',
    },
    graduationYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'graduation_year',
    },
    postgraduationField: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'postgraduation_field',
    },
    postgraduationCgpa: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: true,
      field: 'postgraduation_cgpa',
    },
    
    // Subject & Academic Strengths
    strongSubjects: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'strong_subjects',
    },
    weakSubjects: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'weak_subjects',
    },
    favoriteSubjects: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'favorite_subjects',
    },
    learningStyle: {
      type: DataTypes.ENUM('visual', 'auditory', 'kinesthetic', 'reading_writing'),
      allowNull: true,
      field: 'learning_style',
    },
    
    // Career Aspirations
    careerGoals: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'career_goals',
    },
    preferredCareers: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'preferred_careers',
    },
    dreamCompanies: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'dream_companies',
    },
    workPreference: {
      type: DataTypes.ENUM('remote', 'office', 'hybrid', 'field'),
      allowNull: true,
      field: 'work_preference',
    },
    preferredJobLocations: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'preferred_job_locations',
    },
    
    // Competitive Exams
    examsAppeared: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'exams_appeared',
    },
    examsPreparing: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'exams_preparing',
    },
    examPreparationDuration: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'exam_preparation_duration',
    },
    
    // Skills & Extracurriculars
    technicalSkills: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'technical_skills',
    },
    softSkills: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'soft_skills',
    },
    languagesKnown: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'languages_known',
    },
    hobbies: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    extracurricularActivities: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'extracurricular_activities',
    },
    achievements: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    certifications: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    
    // Personal & Background
    category: {
      type: DataTypes.ENUM('General', 'OBC', 'SC', 'ST', 'EWS'),
      allowNull: true,
    },
    isPwd: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_pwd',
    },
    familyIncomeRange: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'family_income_range',
    },
    parentOccupation: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'parent_occupation',
    },
    parentEducation: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'parent_education',
    },
    
    // Financial Preferences
    budgetForEducation: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'budget_for_education',
    },
    needScholarship: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'need_scholarship',
    },
    needEducationLoan: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'need_education_loan',
    },
    canRelocate: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'can_relocate',
    },
    
    // Personality
    personalityType: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'personality_type',
    },
    hollandCode: {
      type: DataTypes.STRING(6),
      allowNull: true,
      field: 'holland_code',
    },
    bigFiveScores: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'big_five_scores',
    },
    
    // AI Guidance Preferences
    guidanceAreas: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'guidance_areas',
    },
    communicationPreference: {
      type: DataTypes.ENUM('detailed', 'concise', 'visual'),
      allowNull: true,
      field: 'communication_preference',
    },
    mentorshipNeeded: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'mentorship_needed',
    },
    
    // Metadata
    lastProfileUpdate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_profile_update',
    },
    onboardingCompleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'onboarding_completed',
    },
    onboardingStep: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'onboarding_step',
    },
  },
  {
    sequelize,
    modelName: 'UserProfile',
    tableName: 'user_profiles',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeSave: (profile: UserProfile) => {
        // Calculate profile completion percentage
        let score = 0;
        if (profile.firstName) score += 5;
        if (profile.lastName) score += 5;
        if (profile.dateOfBirth) score += 5;
        if (profile.city) score += 5;
        if (profile.state) score += 5;
        if (profile.currentClass || profile.educationLevel) score += 5;
        if (profile.schoolCollege) score += 5;
        if (profile.strongSubjects) score += 10;
        if (profile.careerGoals) score += 10;
        if (profile.targetExams) score += 10;
        if (profile.interests) score += 10;
        if (profile.category) score += 5;
        if (profile.budgetForEducation) score += 5;
        if (profile.guidanceAreas) score += 10;
        if (profile.stream) score += 5;
        
        profile.profileCompletionPercentage = score;
        profile.profileCompleted = score >= 70;
        profile.lastProfileUpdate = new Date();
      }
    }
  }
);

export default UserProfile;
