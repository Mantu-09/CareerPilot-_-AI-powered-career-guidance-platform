/**
 * Student Profile Interface
 * Represents the user data available for context injection
 */
export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  currentClass: '10' | '11' | '12' | 'graduation' | 'postgraduation';
  
  // Academic Information
  academicPercentage?: number;
  strongSubjects?: string[];
  favoriteSubjects?: string[];
  
  // Career & Interests
  careerGoals?: string;
  interests?: string[];
  personalityTraits?: string[];
  
  // Assessment Results
  assessmentCompleted?: boolean;
  hollandCode?: string; // RIASEC
  bigFiveScores?: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
  };
  aptitudeScores?: {
    verbal: number;
    numerical: number;
    logical: number;
    spatial: number;
  };
  
  // Location & Background
  city: string;
  state: string;
  pincode?: string;
  category?: 'General' | 'OBC' | 'SC' | 'ST' | 'EWS';
  
  // Financial
  budgetRange?: string;
  financialCategory?: 'low' | 'medium' | 'high';
  
  // Platform Activity
  recentSearches?: string[];
  lastActive?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Chat Message Interface
 */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    intent?: string;
    ragChunksUsed?: number;
    confidence?: number;
    [key: string]: any;
  };
}

/**
 * Chat Context Interface
 */
export interface ChatContext {
  userId: string;
  sessionId: string;
  userType: 'student' | 'parent';
  studentProfile?: StudentProfile;
  conversationHistory: ChatMessage[];
}

/**
 * Prompt Template Interface
 */
export interface PromptTemplate {
  id: string;
  category: 'career' | 'college' | 'exam' | 'coaching' | 'stream' | 'financial' | 'application' | 'general';
  userType: 'student' | 'parent' | 'both';
  displayText: string;
  fullPrompt: string;
  requiredContext?: string[];
  priority: number;
  tags: string[];
}

/**
 * Intent Detection Result
 */
export interface IntentResult {
  category: string;
  subcategory?: string;
  keywords: string[];
  confidence: number;
}

/**
 * Document Metadata for RAG
 */
export interface DocumentMetadata {
  category: 'career' | 'college' | 'exam' | 'coaching' | 'stream' | 'financial' | 'platform';
  source: string;
  lastUpdated: Date;
  importance: number;
  region?: 'north' | 'south' | 'east' | 'west' | 'all';
  tags?: string[];
}

/**
 * RAG Document Interface
 */
export interface RAGDocument {
  content: string;
  metadata: DocumentMetadata;
}
