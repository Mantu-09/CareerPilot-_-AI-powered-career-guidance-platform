import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// ============================================
// Property Review Interface
// ============================================
export interface PropertyReviewAttributes {
  id: string;
  property_id: string;
  student_id: string;
  booking_id?: string;
  
  // Ratings
  overall_rating: number;
  cleanliness_rating?: number;
  food_rating?: number;
  location_rating?: number;
  value_rating?: number;
  safety_rating?: number;
  amenities_rating?: number;
  owner_rating?: number;
  
  // Content
  review_title?: string;
  review_text?: string;
  pros?: string;
  cons?: string;
  images?: string;
  
  // Verification
  is_verified_stay: boolean;
  stay_duration_months?: number;
  stayed_from?: Date;
  stayed_until?: Date;
  
  // Engagement
  helpful_count: number;
  not_helpful_count: number;
  
  // Owner Response
  owner_response?: string;
  owner_responded_at?: Date;
  
  // Moderation
  is_approved: boolean;
  is_flagged: boolean;
  flag_reason?: string;
  
  created_at?: Date;
  updated_at?: Date;
}

interface PropertyReviewCreationAttributes extends Optional<PropertyReviewAttributes, 
  'id' | 'is_verified_stay' | 'helpful_count' | 'not_helpful_count' | 'is_approved' | 'is_flagged'> {}

// ============================================
// Property Review Model
// ============================================
class PropertyReview extends Model<PropertyReviewAttributes, PropertyReviewCreationAttributes> 
  implements PropertyReviewAttributes {
  
  public id!: string;
  public property_id!: string;
  public student_id!: string;
  public booking_id?: string;
  
  public overall_rating!: number;
  public cleanliness_rating?: number;
  public food_rating?: number;
  public location_rating?: number;
  public value_rating?: number;
  public safety_rating?: number;
  public amenities_rating?: number;
  public owner_rating?: number;
  
  public review_title?: string;
  public review_text?: string;
  public pros?: string;
  public cons?: string;
  public images?: string;
  
  public is_verified_stay!: boolean;
  public stay_duration_months?: number;
  public stayed_from?: Date;
  public stayed_until?: Date;
  
  public helpful_count!: number;
  public not_helpful_count!: number;
  
  public owner_response?: string;
  public owner_responded_at?: Date;
  
  public is_approved!: boolean;
  public is_flagged!: boolean;
  public flag_reason?: string;
  
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Helper methods
  public getImagesArray(): string[] {
    if (!this.images) return [];
    try {
      return JSON.parse(this.images);
    } catch {
      return [];
    }
  }

  public getAverageRating(): number {
    const ratings = [
      this.cleanliness_rating,
      this.food_rating,
      this.location_rating,
      this.value_rating,
      this.safety_rating,
      this.amenities_rating,
      this.owner_rating
    ].filter(r => r !== null && r !== undefined) as number[];
    
    if (ratings.length === 0) return this.overall_rating;
    return ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
  }
}

PropertyReview.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    property_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'properties',
        key: 'id'
      }
    },
    student_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    booking_id: {
      type: DataTypes.UUID,
      allowNull: true
    },
    overall_rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5
      }
    },
    cleanliness_rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 }
    },
    food_rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 }
    },
    location_rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 }
    },
    value_rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 }
    },
    safety_rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 }
    },
    amenities_rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 }
    },
    owner_rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 }
    },
    review_title: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    review_text: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    pros: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    cons: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    images: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    is_verified_stay: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    stay_duration_months: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    stayed_from: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    stayed_until: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    helpful_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    not_helpful_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    owner_response: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    owner_responded_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    is_approved: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    is_flagged: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    flag_reason: {
      type: DataTypes.STRING(255),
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
    tableName: 'property_reviews',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['property_id'] },
      { fields: ['student_id'] },
      { fields: ['overall_rating'] },
      { fields: ['is_approved'] }
    ]
  }
);

export default PropertyReview;
