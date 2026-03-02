import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// Match Status
export enum MatchStatus {
  PENDING = 'pending',
  LIKED = 'liked',
  PASSED = 'passed',
  MUTUAL = 'mutual',
  CONNECTED = 'connected',
  BLOCKED = 'blocked'
}

// User Action
export enum UserAction {
  NONE = 'none',
  LIKED = 'liked',
  SUPER_LIKED = 'super_liked',
  PASSED = 'passed',
  BLOCKED = 'blocked'
}

// Interface for Roommate Match
export interface RoommateMatchAttributes {
  id: string;
  profileId1: string;
  profileId2: string;
  
  // Match Scores
  overallScore: number;
  lifestyleScore: number;
  habitsScore: number;
  socialScore: number;
  preferencesScore: number;
  
  // Match Status
  status: MatchStatus;
  
  // Actions
  user1Action: UserAction;
  user1ActionDate?: Date;
  user2Action: UserAction;
  user2ActionDate?: Date;
  
  // Connection
  isMutual: boolean;
  mutualDate?: Date;
  
  // Communication
  chatEnabled: boolean;
  contactShared: boolean;
  contactSharedDate?: Date;
  
  // Premium Features
  isSuperLike: boolean;
  superLikeBy?: string;
  
  // Notes (private to each user)
  initialMessage?: string;
  user1Notes?: string;
  user2Notes?: string;
  
  // Compatibility Breakdown
  compatibilityDetails?: object;
  
  // Reporting
  reported: boolean;
  reportedBy?: string;
  reportReason?: string;
  reportReviewed: boolean;
  
  // Timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RoommateMatchCreationAttributes extends Optional<RoommateMatchAttributes, 
  'id' | 'overallScore' | 'lifestyleScore' | 'habitsScore' | 'socialScore' | 
  'preferencesScore' | 'status' | 'user1Action' | 'user2Action' | 'isMutual' | 
  'chatEnabled' | 'contactShared' | 'isSuperLike' | 'reported' | 'reportReviewed' |
  'createdAt' | 'updatedAt'> {}

class RoommateMatch extends Model<RoommateMatchAttributes, RoommateMatchCreationAttributes> 
  implements RoommateMatchAttributes {
  public id!: string;
  public profileId1!: string;
  public profileId2!: string;
  
  public overallScore!: number;
  public lifestyleScore!: number;
  public habitsScore!: number;
  public socialScore!: number;
  public preferencesScore!: number;
  
  public status!: MatchStatus;
  
  public user1Action!: UserAction;
  public user1ActionDate?: Date;
  public user2Action!: UserAction;
  public user2ActionDate?: Date;
  
  public isMutual!: boolean;
  public mutualDate?: Date;
  
  public chatEnabled!: boolean;
  public contactShared!: boolean;
  public contactSharedDate?: Date;
  
  public isSuperLike!: boolean;
  public superLikeBy?: string;
  
  public initialMessage?: string;
  public user1Notes?: string;
  public user2Notes?: string;
  
  public compatibilityDetails?: object;
  
  public reported!: boolean;
  public reportedBy?: string;
  public reportReason?: string;
  public reportReviewed!: boolean;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

RoommateMatch.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    profileId1: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'profile_id_1',
      references: {
        model: 'roommate_profiles',
        key: 'id',
      },
    },
    profileId2: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'profile_id_2',
      references: {
        model: 'roommate_profiles',
        key: 'id',
      },
    },
    overallScore: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'overall_score',
    },
    lifestyleScore: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'lifestyle_score',
    },
    habitsScore: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'habits_score',
    },
    socialScore: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'social_score',
    },
    preferencesScore: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'preferences_score',
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: MatchStatus.PENDING,
    },
    user1Action: {
      type: DataTypes.STRING(20),
      defaultValue: UserAction.NONE,
      field: 'user_1_action',
    },
    user1ActionDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'user_1_action_date',
    },
    user2Action: {
      type: DataTypes.STRING(20),
      defaultValue: UserAction.NONE,
      field: 'user_2_action',
    },
    user2ActionDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'user_2_action_date',
    },
    isMutual: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_mutual',
    },
    mutualDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'mutual_date',
    },
    chatEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'chat_enabled',
    },
    contactShared: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'contact_shared',
    },
    contactSharedDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'contact_shared_date',
    },
    isSuperLike: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_super_like',
    },
    superLikeBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'super_like_by',
    },
    initialMessage: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'initial_message',
    },
    user1Notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'user_1_notes',
    },
    user2Notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'user_2_notes',
    },
    compatibilityDetails: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
      field: 'compatibility_details',
    },
    reported: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    reportedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'reported_by',
    },
    reportReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'report_reason',
    },
    reportReviewed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'report_reviewed',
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
    modelName: 'RoommateMatch',
    tableName: 'roommate_matches',
    timestamps: true,
    underscored: true,
  }
);

export default RoommateMatch;
