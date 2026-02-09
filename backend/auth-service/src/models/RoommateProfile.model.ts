import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// Enums matching the database constraints
export enum RoommateGender {
  MALE = 'male',
  FEMALE = 'female',
  NON_BINARY = 'non_binary',
  PREFER_NOT_TO_SAY = 'prefer_not_to_say'
}

export enum RoommateOccupation {
  STUDENT = 'student',
  WORKING_PROFESSIONAL = 'working_professional',
  FREELANCER = 'freelancer',
  BUSINESS_OWNER = 'business_owner',
  OTHER = 'other'
}

export enum SleepSchedule {
  EARLY_BIRD = 'early_bird',
  NIGHT_OWL = 'night_owl',
  FLEXIBLE = 'flexible'
}

export enum StayDuration {
  SHORT_TERM = 'short_term',
  LONG_TERM = 'long_term',
  FLEXIBLE = 'flexible'
}

export enum FoodPreference {
  VEGETARIAN = 'vegetarian',
  NON_VEGETARIAN = 'non_vegetarian',
  VEGAN = 'vegan',
  EGGETARIAN = 'eggetarian',
  NO_PREFERENCE = 'no_preference'
}

export enum SmokingPreference {
  NEVER = 'never',
  OUTSIDE_ONLY = 'outside_only',
  SOMETIMES = 'sometimes',
  REGULARLY = 'regularly'
}

export enum DrinkingPreference {
  NEVER = 'never',
  SOCIALLY = 'socially',
  REGULARLY = 'regularly'
}

export enum PersonalityType {
  INTROVERT = 'introvert',
  EXTROVERT = 'extrovert',
  AMBIVERT = 'ambivert'
}

export enum PrivacyLevel {
  PUBLIC = 'public',
  MATCHES_ONLY = 'matches_only',
  HIDDEN = 'hidden'
}

export enum GuestFrequency {
  NEVER = 'never',
  RARELY = 'rarely',
  SOMETIMES = 'sometimes',
  FREQUENTLY = 'frequently'
}

export enum PartyHabits {
  NEVER = 'never',
  OCCASIONALLY = 'occasionally',
  WEEKENDS = 'weekends',
  FREQUENTLY = 'frequently'
}

export enum CookingFrequency {
  DAILY = 'daily',
  FEW_TIMES_WEEK = 'few_times_week',
  RARELY = 'rarely',
  NEVER = 'never'
}

export enum CommonAreaUsage {
  MINIMAL = 'minimal',
  MODERATE = 'moderate',
  FREQUENT = 'frequent'
}

export enum RoomTemperature {
  COLD = 'cold',
  MODERATE = 'moderate',
  WARM = 'warm'
}

export enum LookingForGender {
  MALE = 'male',
  FEMALE = 'female',
  ANY = 'any',
  SAME_GENDER = 'same_gender'
}

export enum ShowPhotoTo {
  EVERYONE = 'everyone',
  MATCHES_ONLY = 'matches_only',
  NO_ONE = 'no_one',
  VERIFIED_ONLY = 'verified_only'
}

export enum ShowContactTo {
  NO_ONE = 'no_one',
  MATCHES_ONLY = 'matches_only',
  CONNECTED_ONLY = 'connected_only'
}

// Interface for Roommate Profile
export interface RoommateProfileAttributes {
  id: string;
  userId: string;
  
  // Basic Info
  displayName: string;
  age: number;
  gender: RoommateGender;
  occupation: RoommateOccupation;
  institutionOrCompany?: string;
  
  // Location Preferences
  preferredCities: string[];
  preferredLocalities: string[];
  preferredCity?: string;
  preferredLocality?: string;
  budgetMin: number;
  budgetMax: number;
  moveInDate?: Date;
  stayDuration: StayDuration;
  
  // Lifestyle & Habits
  sleepSchedule: SleepSchedule;
  wakeUpTime?: string;
  sleepTime?: string;
  workFromHome: boolean;
  cleanlinessLevel: number;
  noiseTolerance: number;
  guestFrequency: GuestFrequency;
  partyHabits: PartyHabits;
  
  // Food & Kitchen
  foodPreference: FoodPreference;
  cookingFrequency: CookingFrequency;
  sharedGroceries: boolean;
  
  // Smoking & Drinking
  smoking: SmokingPreference;
  drinking: DrinkingPreference;
  
  // Pets
  hasPets: boolean;
  petType?: string;
  petFriendly: boolean;
  
  // Personality & Social
  personalityType: PersonalityType;
  socialLevel: number;
  
  // Study/Work Habits
  studyMusic: boolean;
  commonAreaUsage: CommonAreaUsage;
  
  // Additional Preferences
  acPreference: boolean;
  roomTemperature: RoomTemperature;
  
  // Looking For
  lookingForGender: LookingForGender;
  
  // Bio & Interests
  bio?: string;
  interests: string[];
  languages: string[];
  
  // Profile Media
  profilePhotoUrl?: string;
  photos: string[];
  
  // Verification & Trust
  isVerified: boolean;
  verificationType?: string;
  verificationDate?: Date;
  trustScore: number;
  
  // Privacy Settings
  privacyLevel: PrivacyLevel;
  showPhotoTo: ShowPhotoTo;
  showContactTo: ShowContactTo;
  showInstitution: boolean;
  showExactLocation: boolean;
  anonymousUntilMatch: boolean;
  
  // Matching
  isActivelySearching: boolean;
  isProfileComplete: boolean;
  lastActive?: Date;
  matchScoreThreshold: number;
  
  // Stats
  profileViews: number;
  matchesCount: number;
  
  // Timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RoommateProfileCreationAttributes extends Optional<RoommateProfileAttributes, 
  'id' | 'preferredCities' | 'preferredLocalities' | 'stayDuration' | 'sleepSchedule' |
  'workFromHome' | 'cleanlinessLevel' | 'noiseTolerance' | 'guestFrequency' | 'partyHabits' |
  'foodPreference' | 'cookingFrequency' | 'sharedGroceries' | 'smoking' | 'drinking' |
  'hasPets' | 'petFriendly' | 'personalityType' | 'socialLevel' | 'studyMusic' |
  'commonAreaUsage' | 'acPreference' | 'roomTemperature' | 'lookingForGender' |
  'interests' | 'languages' | 'photos' | 'isVerified' | 'trustScore' | 'privacyLevel' |
  'showPhotoTo' | 'showContactTo' | 'showInstitution' | 'showExactLocation' |
  'anonymousUntilMatch' | 'isActivelySearching' | 'isProfileComplete' | 'matchScoreThreshold' |
  'profileViews' | 'matchesCount' | 'createdAt' | 'updatedAt'> {}

class RoommateProfile extends Model<RoommateProfileAttributes, RoommateProfileCreationAttributes> 
  implements RoommateProfileAttributes {
  public id!: string;
  public userId!: string;
  
  public displayName!: string;
  public age!: number;
  public gender!: RoommateGender;
  public occupation!: RoommateOccupation;
  public institutionOrCompany?: string;
  
  public preferredCities!: string[];
  public preferredLocalities!: string[];
  public preferredCity?: string;
  public preferredLocality?: string;
  public budgetMin!: number;
  public budgetMax!: number;
  public moveInDate?: Date;
  public stayDuration!: StayDuration;
  
  public sleepSchedule!: SleepSchedule;
  public wakeUpTime?: string;
  public sleepTime?: string;
  public workFromHome!: boolean;
  public cleanlinessLevel!: number;
  public noiseTolerance!: number;
  public guestFrequency!: GuestFrequency;
  public partyHabits!: PartyHabits;
  
  public foodPreference!: FoodPreference;
  public cookingFrequency!: CookingFrequency;
  public sharedGroceries!: boolean;
  
  public smoking!: SmokingPreference;
  public drinking!: DrinkingPreference;
  
  public hasPets!: boolean;
  public petType?: string;
  public petFriendly!: boolean;
  
  public personalityType!: PersonalityType;
  public socialLevel!: number;
  
  public studyMusic!: boolean;
  public commonAreaUsage!: CommonAreaUsage;
  
  public acPreference!: boolean;
  public roomTemperature!: RoomTemperature;
  
  public lookingForGender!: LookingForGender;
  
  public bio?: string;
  public interests!: string[];
  public languages!: string[];
  
  public profilePhotoUrl?: string;
  public photos!: string[];
  
  public isVerified!: boolean;
  public verificationType?: string;
  public verificationDate?: Date;
  public trustScore!: number;
  
  public privacyLevel!: PrivacyLevel;
  public showPhotoTo!: ShowPhotoTo;
  public showContactTo!: ShowContactTo;
  public showInstitution!: boolean;
  public showExactLocation!: boolean;
  public anonymousUntilMatch!: boolean;
  
  public isActivelySearching!: boolean;
  public isProfileComplete!: boolean;
  public lastActive?: Date;
  public matchScoreThreshold!: number;
  
  public profileViews!: number;
  public matchesCount!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

RoommateProfile.init(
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
    displayName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'display_name',
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 18,
        max: 100,
      },
    },
    gender: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    occupation: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    institutionOrCompany: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'institution_or_company',
    },
    preferredCities: {
      type: DataTypes.JSONB,
      defaultValue: [],
      field: 'preferred_cities',
    },
    preferredLocalities: {
      type: DataTypes.JSONB,
      defaultValue: [],
      field: 'preferred_localities',
    },
    preferredCity: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'preferred_city',
    },
    preferredLocality: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'preferred_locality',
    },
    budgetMin: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 5000,
      field: 'budget_min',
    },
    budgetMax: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 20000,
      field: 'budget_max',
    },
    moveInDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'move_in_date',
    },
    stayDuration: {
      type: DataTypes.STRING(20),
      defaultValue: StayDuration.FLEXIBLE,
      field: 'stay_duration',
    },
    sleepSchedule: {
      type: DataTypes.STRING(20),
      defaultValue: SleepSchedule.FLEXIBLE,
      field: 'sleep_schedule',
    },
    wakeUpTime: {
      type: DataTypes.TIME,
      allowNull: true,
      field: 'wake_up_time',
    },
    sleepTime: {
      type: DataTypes.TIME,
      allowNull: true,
      field: 'sleep_time',
    },
    workFromHome: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'work_from_home',
    },
    cleanlinessLevel: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
      field: 'cleanliness_level',
    },
    noiseTolerance: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
      field: 'noise_tolerance',
    },
    guestFrequency: {
      type: DataTypes.STRING(20),
      defaultValue: GuestFrequency.SOMETIMES,
      field: 'guest_frequency',
    },
    partyHabits: {
      type: DataTypes.STRING(20),
      defaultValue: PartyHabits.OCCASIONALLY,
      field: 'party_habits',
    },
    foodPreference: {
      type: DataTypes.STRING(20),
      defaultValue: FoodPreference.NO_PREFERENCE,
      field: 'food_preference',
    },
    cookingFrequency: {
      type: DataTypes.STRING(20),
      defaultValue: CookingFrequency.FEW_TIMES_WEEK,
      field: 'cooking_frequency',
    },
    sharedGroceries: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'shared_groceries',
    },
    smoking: {
      type: DataTypes.STRING(20),
      defaultValue: SmokingPreference.NEVER,
    },
    drinking: {
      type: DataTypes.STRING(20),
      defaultValue: DrinkingPreference.SOCIALLY,
    },
    hasPets: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'has_pets',
    },
    petType: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'pet_type',
    },
    petFriendly: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'pet_friendly',
    },
    personalityType: {
      type: DataTypes.STRING(20),
      defaultValue: PersonalityType.AMBIVERT,
      field: 'personality_type',
    },
    socialLevel: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
      field: 'social_level',
    },
    studyMusic: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'study_music',
    },
    commonAreaUsage: {
      type: DataTypes.STRING(20),
      defaultValue: CommonAreaUsage.MODERATE,
      field: 'common_area_usage',
    },
    acPreference: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'ac_preference',
    },
    roomTemperature: {
      type: DataTypes.STRING(20),
      defaultValue: RoomTemperature.MODERATE,
      field: 'room_temperature',
    },
    lookingForGender: {
      type: DataTypes.STRING(20),
      defaultValue: LookingForGender.ANY,
      field: 'looking_for_gender',
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    interests: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    languages: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    profilePhotoUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'profile_photo_url',
    },
    photos: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_verified',
    },
    verificationType: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: 'verification_type',
    },
    verificationDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'verification_date',
    },
    trustScore: {
      type: DataTypes.INTEGER,
      defaultValue: 50,
      field: 'trust_score',
    },
    privacyLevel: {
      type: DataTypes.STRING(20),
      defaultValue: PrivacyLevel.PUBLIC,
      field: 'privacy_level',
    },
    showPhotoTo: {
      type: DataTypes.STRING(30),
      defaultValue: ShowPhotoTo.EVERYONE,
      field: 'show_photo_to',
    },
    showContactTo: {
      type: DataTypes.STRING(30),
      defaultValue: ShowContactTo.MATCHES_ONLY,
      field: 'show_contact_to',
    },
    showInstitution: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'show_institution',
    },
    showExactLocation: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'show_exact_location',
    },
    anonymousUntilMatch: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'anonymous_until_match',
    },
    isActivelySearching: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_actively_searching',
    },
    isProfileComplete: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_profile_complete',
    },
    lastActive: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_active',
    },
    matchScoreThreshold: {
      type: DataTypes.INTEGER,
      defaultValue: 50,
      field: 'match_score_threshold',
    },
    profileViews: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'profile_views',
    },
    matchesCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'matches_count',
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    modelName: 'RoommateProfile',
    tableName: 'roommate_profiles',
    timestamps: true,
    underscored: true,
  }
);

export default RoommateProfile;
