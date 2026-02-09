/**
 * AssessmentAttempt Model
 * 
 * This model stores individual assessment attempts by users.
 * Each attempt captures the responses, timing, and metadata.
 * 
 * @fileoverview MongoDB schema for assessment attempts
 * @author CareerPilot Development Team
 * @version 1.0.0
 * @created 2025-11-13
 */

import mongoose, { Schema, Document } from 'mongoose';

/**
 * Assessment types available in the platform
 */
export enum AssessmentType {
  BIG_FIVE = 'bigfive',
  HOLLAND_CODE = 'holland',
  APTITUDE = 'aptitude'
}

/**
 * Assessment status tracking
 */
export enum AssessmentStatus {
  STARTED = 'started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  ABANDONED = 'abandoned'
}

/**
 * Interface for assessment responses
 * Key: Question ID (e.g., "O1", "R5", "Q10")
 * Value: User's response (1-5 for ratings, 0-3 for MCQ answers)
 */
export interface IAssessmentResponses {
  [questionId: string]: number;
}

/**
 * AssessmentAttempt Document Interface
 */
export interface IAssessmentAttempt extends Document {
  userId: string; // Reference to User ID from auth-service
  assessmentType: AssessmentType;
  responses: Map<string, number>;
  status: AssessmentStatus;
  
  // Timing information
  startedAt: Date;
  lastUpdatedAt: Date;
  completedAt?: Date;
  timeSpentSeconds: number; // Total time spent in seconds
  
  // Progress tracking
  totalQuestions: number;
  answeredQuestions: number;
  progressPercentage: number;
  
  // Metadata
  ipAddress?: string;
  userAgent?: string;
  deviceType?: string; // 'mobile' | 'tablet' | 'desktop'
  
  // Scoring (calculated on completion)
  rawScores?: any; // Flexible schema for different assessment types
  isScored: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

/**
 * AssessmentAttempt Schema
 */
const AssessmentAttemptSchema: Schema = new Schema(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      index: true
    },
    
    assessmentType: {
      type: String,
      enum: Object.values(AssessmentType),
      required: [true, 'Assessment type is required'],
      index: true
    },
    
    responses: {
      type: Map,
      of: Number,
      default: new Map(),
      validate: {
        validator: function(map: Map<string, number>) {
          // Validate that all values are numbers
          for (const value of map.values()) {
            if (typeof value !== 'number' || value < 0) {
              return false;
            }
          }
          return true;
        },
        message: 'All response values must be valid positive numbers'
      }
    },
    
    status: {
      type: String,
      enum: Object.values(AssessmentStatus),
      default: AssessmentStatus.STARTED,
      required: true
    },
    
    // Timing
    startedAt: {
      type: Date,
      default: Date.now,
      required: true
    },
    
    lastUpdatedAt: {
      type: Date,
      default: Date.now,
      required: true
    },
    
    completedAt: {
      type: Date,
      default: null
    },
    
    timeSpentSeconds: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // Progress
    totalQuestions: {
      type: Number,
      required: true,
      min: 1
    },
    
    answeredQuestions: {
      type: Number,
      default: 0,
      min: 0
    },
    
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    
    // Metadata
    ipAddress: {
      type: String,
      default: null
    },
    
    userAgent: {
      type: String,
      default: null
    },
    
    deviceType: {
      type: String,
      enum: ['mobile', 'tablet', 'desktop', 'unknown'],
      default: 'unknown'
    },
    
    // Scoring
    rawScores: {
      type: Schema.Types.Mixed,
      default: null
    },
    
    isScored: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true, // Automatically manage createdAt and updatedAt
    collection: 'assessment_attempts'
  }
);

/**
 * Indexes for performance optimization
 */
// Compound index for finding user's attempts by type
AssessmentAttemptSchema.index({ userId: 1, assessmentType: 1 });

// Index for finding incomplete assessments
AssessmentAttemptSchema.index({ status: 1, startedAt: 1 });

// Index for finding recent attempts
AssessmentAttemptSchema.index({ userId: 1, createdAt: -1 });

/**
 * Pre-save middleware to update progress percentage
 */
AssessmentAttemptSchema.pre('save', function(next) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const attempt = this as any;
  
  // Update progress percentage
  if (attempt.totalQuestions > 0) {
    attempt.progressPercentage = Math.round(
      (attempt.answeredQuestions / attempt.totalQuestions) * 100
    );
  }
  
  // Update lastUpdatedAt
  attempt.lastUpdatedAt = new Date();
  
  next();
});

/**
 * Instance method to add/update a response
 */
AssessmentAttemptSchema.methods.addResponse = function(
  questionId: string,
  answer: number
): void {
  const attempt = this as IAssessmentAttempt;
  
  // Check if this is a new answer
  const isNewAnswer = !attempt.responses.has(questionId);
  
  // Add or update response
  attempt.responses.set(questionId, answer);
  
  // Update answered questions count
  if (isNewAnswer) {
    attempt.answeredQuestions = attempt.responses.size;
  }
  
  // Update status to in_progress if it was started
  if (attempt.status === AssessmentStatus.STARTED) {
    attempt.status = AssessmentStatus.IN_PROGRESS;
  }
};

/**
 * Instance method to mark assessment as completed
 */
AssessmentAttemptSchema.methods.markCompleted = function(
  rawScores: any
): void {
  const attempt = this as IAssessmentAttempt;
  
  attempt.status = AssessmentStatus.COMPLETED;
  attempt.completedAt = new Date();
  attempt.rawScores = rawScores;
  attempt.isScored = true;
  attempt.progressPercentage = 100;
};

/**
 * Instance method to mark assessment as abandoned
 */
AssessmentAttemptSchema.methods.markAbandoned = function(): void {
  const attempt = this as IAssessmentAttempt;
  attempt.status = AssessmentStatus.ABANDONED;
};

/**
 * Static method to find user's latest attempt for a specific assessment type
 */
AssessmentAttemptSchema.statics.findLatestAttempt = async function(
  userId: string,
  assessmentType: AssessmentType
): Promise<IAssessmentAttempt | null> {
  return this.findOne({ userId, assessmentType })
    .sort({ createdAt: -1 })
    .exec();
};

/**
 * Static method to find user's completed attempts
 */
AssessmentAttemptSchema.statics.findCompletedAttempts = async function(
  userId: string
): Promise<IAssessmentAttempt[]> {
  return this.find({
    userId,
    status: AssessmentStatus.COMPLETED
  })
    .sort({ completedAt: -1 })
    .exec();
};

/**
 * Static method to check if user has completed all assessments
 */
AssessmentAttemptSchema.statics.hasCompletedAllAssessments = async function(
  userId: string
): Promise<boolean> {
  const completedCount = await this.countDocuments({
    userId,
    status: AssessmentStatus.COMPLETED
  });
  
  return completedCount >= 3; // Big Five + Holland + Aptitude
};

/**
 * Virtual property to get completion status
 */
AssessmentAttemptSchema.virtual('isComplete').get(function() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const attempt = this as any;
  return attempt.status === AssessmentStatus.COMPLETED;
});

/**
 * Virtual property to get time spent in minutes
 */
AssessmentAttemptSchema.virtual('timeSpentMinutes').get(function() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const attempt = this as any;
  return Math.round(attempt.timeSpentSeconds / 60);
});

/**
 * Transform toJSON to include virtuals and clean up
 */
AssessmentAttemptSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    
    // Convert Map to Object for JSON serialization
    if (ret.responses instanceof Map) {
      ret.responses = Object.fromEntries(ret.responses);
    }
    
    return ret;
  }
});

/**
 * Export the model
 */
export const AssessmentAttempt = mongoose.model<IAssessmentAttempt>(
  'AssessmentAttempt',
  AssessmentAttemptSchema
);

export default AssessmentAttempt;
