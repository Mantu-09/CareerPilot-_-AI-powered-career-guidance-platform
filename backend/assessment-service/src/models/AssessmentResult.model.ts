/**
 * AssessmentResult Model
 * 
 * This model stores the comprehensive assessment results for each user,
 * combining scores from all three assessments (Big Five, Holland Code, Aptitude)
 * to generate career recommendations.
 * 
 * @fileoverview MongoDB schema for storing complete assessment results
 * @author CareerPilot Development Team
 * @version 1.0.0
 * @created 2025-11-13
 */

import mongoose, { Schema, Document } from 'mongoose';

/**
 * Big Five personality scores
 */
export interface IBigFiveScores {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
}

/**
 * Big Five interpretation levels
 */
export interface IBigFiveInterpretation {
  openness: 'high' | 'medium' | 'low';
  conscientiousness: 'high' | 'medium' | 'low';
  extraversion: 'high' | 'medium' | 'low';
  agreeableness: 'high' | 'medium' | 'low';
  neuroticism: 'high' | 'medium' | 'low';
}

/**
 * Holland Code scores (RIASEC)
 */
export interface IHollandScores {
  R: number; // Realistic
  I: number; // Investigative
  A: number; // Artistic
  S: number; // Social
  E: number; // Enterprising
  C: number; // Conventional
}

/**
 * Aptitude scores by category
 */
export interface IAptitudeScores {
  quantitative: {
    score: number;
    total: number;
    percentage: number;
  };
  logical: {
    score: number;
    total: number;
    percentage: number;
  };
  verbal: {
    score: number;
    total: number;
    percentage: number;
  };
  spatial: {
    score: number;
    total: number;
    percentage: number;
  };
  overall: {
    score: number;
    total: number;
    percentage: number;
  };
}

/**
 * Career recommendation structure
 */
export interface ICareerRecommendation {
  careerName: string;
  matchPercentage: number;
  description: string;
  requiredEducation: string[];
  averageSalary: {
    min: number;
    max: number;
    currency: string;
  };
  growthProspects: 'high' | 'medium' | 'low';
  personalityFit: number; // 0-100
  interestFit: number; // 0-100
  aptitudeFit: number; // 0-100
  recommendedColleges?: string[];
  recommendedCourses?: string[];
}

/**
 * Strength and weakness analysis
 */
export interface IStrengthWeakness {
  strengths: string[];
  weaknesses: string[];
  developmentAreas: string[];
}

/**
 * AssessmentResult Document Interface
 */
export interface IAssessmentResult extends Document {
  userId: string;
  
  // Assessment attempt references
  bigFiveAttemptId?: string;
  hollandAttemptId?: string;
  aptitudeAttemptId?: string;
  
  // Scores from all assessments
  bigFiveScores?: IBigFiveScores;
  bigFiveInterpretation?: IBigFiveInterpretation;
  
  hollandScores?: IHollandScores;
  hollandCode?: string; // e.g., "RIA", "SEC"
  
  aptitudeScores?: IAptitudeScores;
  
  // Career recommendations (AI-generated)
  careerRecommendations: ICareerRecommendation[];
  topCareer?: ICareerRecommendation;
  
  // Analysis
  strengthsWeaknesses: IStrengthWeakness;
  
  // Overall assessment metrics
  completionPercentage: number; // 0-100
  overallMatchScore: number; // 0-100 (average of top 3 career matches)
  
  // Metadata
  generatedAt: Date;
  lastAccessedAt?: Date;
  accessCount: number;
  
  // Report generation
  pdfReportUrl?: string;
  isPdfGenerated: boolean;
  
  // Sharing
  shareToken?: string; // For sharing results
  isPublic: boolean;
  sharedWith?: string[]; // User IDs who can view this result
  
  createdAt: Date;
  updatedAt: Date;
}

/**
 * AssessmentResult Schema
 */
const AssessmentResultSchema: Schema = new Schema(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      unique: true, // One result per user (latest)
      index: true
    },
    
    // Assessment attempt references
    bigFiveAttemptId: {
      type: Schema.Types.ObjectId,
      ref: 'AssessmentAttempt',
      default: null
    },
    
    hollandAttemptId: {
      type: Schema.Types.ObjectId,
      ref: 'AssessmentAttempt',
      default: null
    },
    
    aptitudeAttemptId: {
      type: Schema.Types.ObjectId,
      ref: 'AssessmentAttempt',
      default: null
    },
    
    // Big Five scores
    bigFiveScores: {
      openness: { type: Number, min: 10, max: 50 },
      conscientiousness: { type: Number, min: 10, max: 50 },
      extraversion: { type: Number, min: 10, max: 50 },
      agreeableness: { type: Number, min: 10, max: 50 },
      neuroticism: { type: Number, min: 10, max: 50 }
    },
    
    bigFiveInterpretation: {
      openness: { type: String, enum: ['high', 'medium', 'low'] },
      conscientiousness: { type: String, enum: ['high', 'medium', 'low'] },
      extraversion: { type: String, enum: ['high', 'medium', 'low'] },
      agreeableness: { type: String, enum: ['high', 'medium', 'low'] },
      neuroticism: { type: String, enum: ['high', 'medium', 'low'] }
    },
    
    // Holland scores
    hollandScores: {
      R: { type: Number, min: 0, max: 50 },
      I: { type: Number, min: 0, max: 50 },
      A: { type: Number, min: 0, max: 50 },
      S: { type: Number, min: 0, max: 50 },
      E: { type: Number, min: 0, max: 50 },
      C: { type: Number, min: 0, max: 50 }
    },
    
    hollandCode: {
      type: String,
      minlength: 3,
      maxlength: 3,
      uppercase: true,
      match: /^[RIASEC]{3}$/
    },
    
    // Aptitude scores
    aptitudeScores: {
      quantitative: {
        score: { type: Number, min: 0 },
        total: { type: Number, min: 0 },
        percentage: { type: Number, min: 0, max: 100 }
      },
      logical: {
        score: { type: Number, min: 0 },
        total: { type: Number, min: 0 },
        percentage: { type: Number, min: 0, max: 100 }
      },
      verbal: {
        score: { type: Number, min: 0 },
        total: { type: Number, min: 0 },
        percentage: { type: Number, min: 0, max: 100 }
      },
      spatial: {
        score: { type: Number, min: 0 },
        total: { type: Number, min: 0 },
        percentage: { type: Number, min: 0, max: 100 }
      },
      overall: {
        score: { type: Number, min: 0 },
        total: { type: Number, min: 0 },
        percentage: { type: Number, min: 0, max: 100 }
      }
    },
    
    // Career recommendations
    careerRecommendations: [{
      careerName: { type: String, required: true },
      matchPercentage: { type: Number, min: 0, max: 100, required: true },
      description: { type: String, required: true },
      requiredEducation: [{ type: String }],
      averageSalary: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 0 },
        currency: { type: String, default: 'INR' }
      },
      growthProspects: {
        type: String,
        enum: ['high', 'medium', 'low'],
        default: 'medium'
      },
      personalityFit: { type: Number, min: 0, max: 100 },
      interestFit: { type: Number, min: 0, max: 100 },
      aptitudeFit: { type: Number, min: 0, max: 100 },
      recommendedColleges: [{ type: String }],
      recommendedCourses: [{ type: String }]
    }],
    
    topCareer: {
      careerName: { type: String },
      matchPercentage: { type: Number, min: 0, max: 100 },
      description: { type: String },
      requiredEducation: [{ type: String }],
      averageSalary: {
        min: { type: Number },
        max: { type: Number },
        currency: { type: String, default: 'INR' }
      },
      growthProspects: {
        type: String,
        enum: ['high', 'medium', 'low']
      },
      personalityFit: { type: Number, min: 0, max: 100 },
      interestFit: { type: Number, min: 0, max: 100 },
      aptitudeFit: { type: Number, min: 0, max: 100 },
      recommendedColleges: [{ type: String }],
      recommendedCourses: [{ type: String }]
    },
    
    // Strengths and weaknesses
    strengthsWeaknesses: {
      strengths: [{ type: String }],
      weaknesses: [{ type: String }],
      developmentAreas: [{ type: String }]
    },
    
    // Overall metrics
    completionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    
    overallMatchScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    
    // Metadata
    generatedAt: {
      type: Date,
      default: Date.now,
      required: true
    },
    
    lastAccessedAt: {
      type: Date,
      default: null
    },
    
    accessCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // PDF report
    pdfReportUrl: {
      type: String,
      default: null
    },
    
    isPdfGenerated: {
      type: Boolean,
      default: false
    },
    
    // Sharing
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
      default: null,
      index: true // Consolidated index declaration
    },
    
    isPublic: {
      type: Boolean,
      default: false
    },
    
    sharedWith: [{
      type: String
    }]
  },
  {
    timestamps: true,
    collection: 'assessment_results'
  }
);

/**
 * Indexes
 */
// shareToken index is already defined in schema with unique: true
// Index for finding public results
AssessmentResultSchema.index({ isPublic: 1, generatedAt: -1 });

/**
 * Pre-save middleware to calculate completion percentage
 */
AssessmentResultSchema.pre('save', function(next: any) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = this as any;
  
  let completedAssessments = 0;
  
  if (result.bigFiveScores) completedAssessments++;
  if (result.hollandScores) completedAssessments++;
  if (result.aptitudeScores) completedAssessments++;
  
  result.completionPercentage = Math.round((completedAssessments / 3) * 100);
  
  // Calculate overall match score from top 3 careers
  if (result.careerRecommendations && result.careerRecommendations.length > 0) {
    const top3 = result.careerRecommendations.slice(0, 3);
    const avgScore = top3.reduce((sum: number, career: any) => sum + career.matchPercentage, 0) / top3.length;
    result.overallMatchScore = Math.round(avgScore);
    
    // Set top career
    result.topCareer = result.careerRecommendations[0];
  }
  
  next();
});

/**
 * Instance method to increment access count
 */
AssessmentResultSchema.methods.recordAccess = function(): void {
  const result = this as IAssessmentResult;
  result.accessCount++;
  result.lastAccessedAt = new Date();
};

/**
 * Instance method to generate share token
 */
AssessmentResultSchema.methods.generateShareToken = function(): string {
  const result = this as IAssessmentResult;
  
  // Generate random token
  const token = Math.random().toString(36).substring(2, 15) + 
                Math.random().toString(36).substring(2, 15);
  
  result.shareToken = token;
  return token;
};

/**
 * Static method to find result by share token
 */
AssessmentResultSchema.statics.findByShareToken = async function(
  token: string
): Promise<IAssessmentResult | null> {
  return this.findOne({ shareToken: token }).exec();
};

/**
 * Static method to check if user has complete results
 */
AssessmentResultSchema.statics.hasCompleteResults = async function(
  userId: string
): Promise<boolean> {
  const result = await this.findOne({ userId }).exec();
  return result ? result.completionPercentage === 100 : false;
};

/**
 * Virtual property to check if result is complete
 */
AssessmentResultSchema.virtual('isComplete').get(function() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = this as any;
  return result.completionPercentage === 100;
});

/**
 * Transform toJSON
 */
AssessmentResultSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc: any, ret: any) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

/**
 * Export the model
 */
export const AssessmentResult = mongoose.model<IAssessmentResult>(
  'AssessmentResult',
  AssessmentResultSchema
);

export default AssessmentResult;
