import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// ComputedMatch — Persisted compatibility scores
// One row per (profile_id, matched_profile_id) pair.
// Computed by recomputeAllMatches or on profile save.
// ============================================

export interface ComputedMatchAttributes {
  id: string;
  /** Profile UUID of the user who owns this match row */
  profile_id: string;
  /** Profile UUID of the person being shown as a match */
  matched_profile_id: string;
  /** 0–100 overall compatibility score */
  compatibility_score: number;
  /**
   * JSON: { lifestyle, habits, social, preferences, details:{...} }
   * Stored as TEXT for broad DB compatibility.
   */
  score_breakdown: string;
  /** true once the user has seen/clicked this card */
  is_seen: boolean;
  /** When this row was last computed */
  computed_at: Date;
}

interface ComputedMatchCreationAttributes
  extends Optional<ComputedMatchAttributes, 'id' | 'score_breakdown' | 'is_seen' | 'computed_at'> {}

class ComputedMatch
  extends Model<ComputedMatchAttributes, ComputedMatchCreationAttributes>
  implements ComputedMatchAttributes {
  public id!: string;
  public profile_id!: string;
  public matched_profile_id!: string;
  public compatibility_score!: number;
  public score_breakdown!: string;
  public is_seen!: boolean;
  public computed_at!: Date;
}

ComputedMatch.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true,
    },
    profile_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    matched_profile_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    compatibility_score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0, max: 100 },
    },
    score_breakdown: {
      type: DataTypes.TEXT,
      defaultValue: '{}',
    },
    is_seen: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    computed_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'computed_matches',
    timestamps: false,
    indexes: [
      // Unique pair — prevents duplicate rows, enables ON CONFLICT DO UPDATE
      { unique: true, fields: ['profile_id', 'matched_profile_id'] },
      { fields: ['profile_id'] },
      { fields: ['compatibility_score'] },
      { fields: ['computed_at'] },
    ],
  }
);

export default ComputedMatch;
