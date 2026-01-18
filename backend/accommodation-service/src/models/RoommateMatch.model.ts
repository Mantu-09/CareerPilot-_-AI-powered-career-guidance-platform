import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// RentMate - Roommate Match Model
// Tracks matches between roommate profiles
// ============================================

export interface RoommateMatchAttributes {
  id: string;
  profile_id_1: string; // The user who initiated
  profile_id_2: string; // The matched user
  
  // Match Score Details
  overall_score: number; // 0-100
  lifestyle_score: number; // Sleep, cleanliness, noise
  habits_score: number; // Smoking, drinking, food
  social_score: number; // Personality, social level
  preferences_score: number; // Budget, location overlap
  
  // Match Status
  status: 'pending' | 'liked' | 'passed' | 'mutual' | 'connected' | 'blocked';
  
  // Actions by each user
  user_1_action: 'none' | 'liked' | 'super_liked' | 'passed' | 'blocked';
  user_1_action_date?: Date;
  user_2_action: 'none' | 'liked' | 'super_liked' | 'passed' | 'blocked';
  user_2_action_date?: Date;
  
  // Connection (when both like)
  is_mutual: boolean;
  mutual_date?: Date;
  
  // Communication
  chat_enabled: boolean;
  contact_shared: boolean;
  contact_shared_date?: Date;
  
  // Premium Features
  is_super_like: boolean;
  super_like_by?: string;
  
  // Notes (private to each user)
  user_1_notes?: string;
  user_2_notes?: string;
  
  // Compatibility Breakdown (JSON)
  compatibility_details: string;
  
  // Reporting
  reported: boolean;
  reported_by?: string;
  report_reason?: string;
  
  created_at?: Date;
  updated_at?: Date;
}

interface RoommateMatchCreationAttributes extends Optional<RoommateMatchAttributes,
  'id' | 'lifestyle_score' | 'habits_score' | 'social_score' | 'preferences_score' |
  'user_1_action_date' | 'user_2_action_date' | 'is_mutual' | 'mutual_date' |
  'chat_enabled' | 'contact_shared' | 'contact_shared_date' | 'is_super_like' |
  'super_like_by' | 'user_1_notes' | 'user_2_notes' | 'reported' | 'reported_by' |
  'report_reason' | 'compatibility_details'> {}

class RoommateMatch extends Model<RoommateMatchAttributes, RoommateMatchCreationAttributes>
  implements RoommateMatchAttributes {
  public id!: string;
  public profile_id_1!: string;
  public profile_id_2!: string;
  
  public overall_score!: number;
  public lifestyle_score!: number;
  public habits_score!: number;
  public social_score!: number;
  public preferences_score!: number;
  
  public status!: 'pending' | 'liked' | 'passed' | 'mutual' | 'connected' | 'blocked';
  
  public user_1_action!: 'none' | 'liked' | 'super_liked' | 'passed' | 'blocked';
  public user_1_action_date?: Date;
  public user_2_action!: 'none' | 'liked' | 'super_liked' | 'passed' | 'blocked';
  public user_2_action_date?: Date;
  
  public is_mutual!: boolean;
  public mutual_date?: Date;
  
  public chat_enabled!: boolean;
  public contact_shared!: boolean;
  public contact_shared_date?: Date;
  
  public is_super_like!: boolean;
  public super_like_by?: string;
  
  public user_1_notes?: string;
  public user_2_notes?: string;
  
  public compatibility_details!: string;
  
  public reported!: boolean;
  public reported_by?: string;
  public report_reason?: string;
  
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

RoommateMatch.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true
    },
    profile_id_1: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'roommate_profiles',
        key: 'id'
      }
    },
    profile_id_2: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'roommate_profiles',
        key: 'id'
      }
    },
    overall_score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 0, max: 100 }
    },
    lifestyle_score: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: { min: 0, max: 100 }
    },
    habits_score: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: { min: 0, max: 100 }
    },
    social_score: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: { min: 0, max: 100 }
    },
    preferences_score: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: { min: 0, max: 100 }
    },
    status: {
      type: DataTypes.ENUM('pending', 'liked', 'passed', 'mutual', 'connected', 'blocked'),
      defaultValue: 'pending'
    },
    user_1_action: {
      type: DataTypes.ENUM('none', 'liked', 'super_liked', 'passed', 'blocked'),
      defaultValue: 'none'
    },
    user_1_action_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    user_2_action: {
      type: DataTypes.ENUM('none', 'liked', 'super_liked', 'passed', 'blocked'),
      defaultValue: 'none'
    },
    user_2_action_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    is_mutual: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    mutual_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    chat_enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    contact_shared: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    contact_shared_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    is_super_like: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    super_like_by: {
      type: DataTypes.UUID,
      allowNull: true
    },
    user_1_notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    user_2_notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    compatibility_details: {
      type: DataTypes.TEXT,
      defaultValue: '{}'
    },
    reported: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    reported_by: {
      type: DataTypes.UUID,
      allowNull: true
    },
    report_reason: {
      type: DataTypes.TEXT,
      allowNull: true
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
    tableName: 'roommate_matches',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['profile_id_1', 'profile_id_2']
      },
      {
        fields: ['status']
      },
      {
        fields: ['is_mutual']
      }
    ]
  }
);

export default RoommateMatch;
