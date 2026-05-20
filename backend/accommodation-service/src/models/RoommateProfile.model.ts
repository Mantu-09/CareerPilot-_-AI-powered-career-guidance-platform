import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// RentMate - Roommate Profile Model
// Smart Roommate Matching System
// ============================================

export interface RoommateProfileAttributes {
  id: string;
  user_id: string;
  
  // Basic Info (Privacy controlled)
  display_name: string;
  age: number;
  gender: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
  occupation: 'student' | 'working_professional' | 'freelancer' | 'business_owner' | 'other';
  institution_or_company?: string;
  
  // Location Preferences
  preferred_cities: string; // JSON array
  preferred_localities: string; // JSON array
  budget_min: number;
  budget_max: number;
  move_in_date?: Date;
  stay_duration: 'short_term' | 'long_term' | 'flexible'; // < 6 months, > 6 months, flexible
  
  // Lifestyle & Habits (Core Matching Criteria)
  sleep_schedule: 'early_bird' | 'night_owl' | 'flexible';
  wake_up_time?: string; // e.g., "6:00 AM"
  sleep_time?: string; // e.g., "11:00 PM"
  work_from_home: boolean;
  
  cleanliness_level: 1 | 2 | 3 | 4 | 5; // 1=relaxed, 5=very clean
  noise_tolerance: 1 | 2 | 3 | 4 | 5; // 1=quiet, 5=doesn't mind noise
  guest_frequency: 'never' | 'rarely' | 'sometimes' | 'frequently';
  party_habits: 'never' | 'occasionally' | 'weekends' | 'frequently';
  
  // Food & Kitchen
  food_preference: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'eggetarian' | 'no_preference';
  cooking_frequency: 'daily' | 'few_times_week' | 'rarely' | 'never';
  shared_groceries: boolean;
  
  // Smoking & Drinking
  smoking: 'never' | 'outside_only' | 'sometimes' | 'regularly';
  drinking: 'never' | 'socially' | 'regularly';
  
  // Pets
  has_pets: boolean;
  pet_type?: string;
  pet_friendly: boolean;
  
  // Personality & Social
  personality_type: 'introvert' | 'extrovert' | 'ambivert';
  social_level: 1 | 2 | 3 | 4 | 5; // 1=very private, 5=very social
  
  // Study/Work Habits
  study_music: boolean; // plays music while studying/working
  common_area_usage: 'minimal' | 'moderate' | 'frequent';
  
  // Additional Preferences
  ac_preference: boolean;
  room_temperature: 'cold' | 'moderate' | 'warm';
  
  // Bio & Interests
  bio?: string;
  interests: string; // JSON array
  languages: string; // JSON array
  
  // Profile Media (Privacy controlled)
  profile_photo_url?: string;
  cover_photo_url?: string;   // Banner/cover image URL
  photos: string; // JSON array of additional photos
  
  // Verification & Trust
  is_verified: boolean;
  verification_type?: 'id_verified' | 'phone_verified' | 'email_verified' | 'institution_verified';
  verification_date?: Date;
  trust_score: number; // 0-100
  
  // Privacy Settings
  privacy_level: 'public' | 'matches_only' | 'hidden';
  show_photo_to: 'everyone' | 'matches_only' | 'after_mutual_interest';
  show_contact_to: 'no_one' | 'matches_only' | 'mutual_matches';
  show_institution: boolean;
  show_exact_location: boolean;
  anonymous_until_match: boolean;
  
  // Matching
  is_actively_searching: boolean;
  last_active: Date;
  match_score_threshold: number; // Minimum match % to show (e.g., 60)
  
  // Stats
  profile_views: number;
  matches_count: number;
  
  created_at?: Date;
  updated_at?: Date;
}

interface RoommateProfileCreationAttributes extends Optional<RoommateProfileAttributes,
  'id' | 'institution_or_company' | 'preferred_localities' | 'move_in_date' | 
  'wake_up_time' | 'sleep_time' | 'pet_type' | 'bio' | 'profile_photo_url' | 
  'photos' | 'is_verified' | 'verification_type' | 'verification_date' | 
  'trust_score' | 'privacy_level' | 'show_photo_to' | 'show_contact_to' |
  'show_institution' | 'show_exact_location' | 'anonymous_until_match' |
  'is_actively_searching' | 'last_active' | 'match_score_threshold' |
  'profile_views' | 'matches_count' | 'interests' | 'languages'> {}

class RoommateProfile extends Model<RoommateProfileAttributes, RoommateProfileCreationAttributes> 
  implements RoommateProfileAttributes {
  public id!: string;
  public user_id!: string;
  public display_name!: string;
  public age!: number;
  public gender!: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
  public occupation!: 'student' | 'working_professional' | 'freelancer' | 'business_owner' | 'other';
  public institution_or_company?: string;
  
  public preferred_cities!: string;
  public preferred_localities!: string;
  public budget_min!: number;
  public budget_max!: number;
  public move_in_date?: Date;
  public stay_duration!: 'short_term' | 'long_term' | 'flexible';
  
  public sleep_schedule!: 'early_bird' | 'night_owl' | 'flexible';
  public wake_up_time?: string;
  public sleep_time?: string;
  public work_from_home!: boolean;
  
  public cleanliness_level!: 1 | 2 | 3 | 4 | 5;
  public noise_tolerance!: 1 | 2 | 3 | 4 | 5;
  public guest_frequency!: 'never' | 'rarely' | 'sometimes' | 'frequently';
  public party_habits!: 'never' | 'occasionally' | 'weekends' | 'frequently';
  
  public food_preference!: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'eggetarian' | 'no_preference';
  public cooking_frequency!: 'daily' | 'few_times_week' | 'rarely' | 'never';
  public shared_groceries!: boolean;
  
  public smoking!: 'never' | 'outside_only' | 'sometimes' | 'regularly';
  public drinking!: 'never' | 'socially' | 'regularly';
  
  public has_pets!: boolean;
  public pet_type?: string;
  public pet_friendly!: boolean;
  
  public personality_type!: 'introvert' | 'extrovert' | 'ambivert';
  public social_level!: 1 | 2 | 3 | 4 | 5;
  
  public study_music!: boolean;
  public common_area_usage!: 'minimal' | 'moderate' | 'frequent';
  
  public ac_preference!: boolean;
  public room_temperature!: 'cold' | 'moderate' | 'warm';
  
  public bio?: string;
  public interests!: string;
  public languages!: string;
  
  public profile_photo_url?: string;
  public cover_photo_url?: string;
  public photos!: string;

  
  public is_verified!: boolean;
  public verification_type?: 'id_verified' | 'phone_verified' | 'email_verified' | 'institution_verified';
  public verification_date?: Date;
  public trust_score!: number;
  
  public privacy_level!: 'public' | 'matches_only' | 'hidden';
  public show_photo_to!: 'everyone' | 'matches_only' | 'after_mutual_interest';
  public show_contact_to!: 'no_one' | 'matches_only' | 'mutual_matches';
  public show_institution!: boolean;
  public show_exact_location!: boolean;
  public anonymous_until_match!: boolean;
  
  public is_actively_searching!: boolean;
  public last_active!: Date;
  public match_score_threshold!: number;
  
  public profile_views!: number;
  public matches_count!: number;
  
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

RoommateProfile.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true
    },
    user_id: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    display_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 18, max: 100 }
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'non_binary', 'prefer_not_to_say'),
      allowNull: false
    },
    occupation: {
      type: DataTypes.ENUM('student', 'working_professional', 'freelancer', 'business_owner', 'other'),
      allowNull: false
    },
    institution_or_company: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    preferred_cities: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '[]'
    },
    preferred_localities: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: '[]'
    },
    budget_min: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 5000
    },
    budget_max: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 20000
    },
    move_in_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    stay_duration: {
      type: DataTypes.ENUM('short_term', 'long_term', 'flexible'),
      defaultValue: 'flexible'
    },
    sleep_schedule: {
      type: DataTypes.ENUM('early_bird', 'night_owl', 'flexible'),
      allowNull: false
    },
    wake_up_time: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    sleep_time: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    work_from_home: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    cleanliness_level: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 }
    },
    noise_tolerance: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 }
    },
    guest_frequency: {
      type: DataTypes.ENUM('never', 'rarely', 'sometimes', 'frequently'),
      defaultValue: 'sometimes'
    },
    party_habits: {
      type: DataTypes.ENUM('never', 'occasionally', 'weekends', 'frequently'),
      defaultValue: 'occasionally'
    },
    food_preference: {
      type: DataTypes.ENUM('vegetarian', 'non_vegetarian', 'vegan', 'eggetarian', 'no_preference'),
      allowNull: false
    },
    cooking_frequency: {
      type: DataTypes.ENUM('daily', 'few_times_week', 'rarely', 'never'),
      defaultValue: 'few_times_week'
    },
    shared_groceries: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    smoking: {
      type: DataTypes.ENUM('never', 'outside_only', 'sometimes', 'regularly'),
      defaultValue: 'never'
    },
    drinking: {
      type: DataTypes.ENUM('never', 'socially', 'regularly'),
      defaultValue: 'socially'
    },
    has_pets: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    pet_type: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    pet_friendly: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    personality_type: {
      type: DataTypes.ENUM('introvert', 'extrovert', 'ambivert'),
      allowNull: false
    },
    social_level: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 }
    },
    study_music: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    common_area_usage: {
      type: DataTypes.ENUM('minimal', 'moderate', 'frequent'),
      defaultValue: 'moderate'
    },
    ac_preference: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    room_temperature: {
      type: DataTypes.ENUM('cold', 'moderate', 'warm'),
      defaultValue: 'moderate'
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    interests: {
      type: DataTypes.TEXT,
      defaultValue: '[]'
    },
    languages: {
      type: DataTypes.TEXT,
      defaultValue: '[]'
    },
    profile_photo_url: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    cover_photo_url: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    photos: {
      type: DataTypes.TEXT,
      defaultValue: '[]'
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verification_type: {
      type: DataTypes.ENUM('id_verified', 'phone_verified', 'email_verified', 'institution_verified'),
      allowNull: true
    },
    verification_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    trust_score: {
      type: DataTypes.INTEGER,
      defaultValue: 50,
      validate: { min: 0, max: 100 }
    },
    privacy_level: {
      type: DataTypes.ENUM('public', 'matches_only', 'hidden'),
      defaultValue: 'matches_only'
    },
    show_photo_to: {
      type: DataTypes.ENUM('everyone', 'matches_only', 'after_mutual_interest'),
      defaultValue: 'matches_only'
    },
    show_contact_to: {
      type: DataTypes.ENUM('no_one', 'matches_only', 'mutual_matches'),
      defaultValue: 'mutual_matches'
    },
    show_institution: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    show_exact_location: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    anonymous_until_match: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    is_actively_searching: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    last_active: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    match_score_threshold: {
      type: DataTypes.INTEGER,
      defaultValue: 60,
      validate: { min: 0, max: 100 }
    },
    profile_views: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    matches_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'roommate_profiles',
    timestamps: true,
    underscored: true
  }
);

export default RoommateProfile;
