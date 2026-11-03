/**
 * College Finder — Core Frontend Types
 * Strict TypeScript interfaces matching College Finder backend API schemas (Prompts 4-11).
 */

export interface CollegeSearchParams {
  q?: string;
  state?: string;
  city?: string;
  district?: string;
  category?: string; // college | university | standalone
  type?: string;     // alias for category
  stream?: string;
  management?: string;
  nirfRankedOnly?: boolean | string;
  aicteApproved?: boolean | string;
  min_rank?: number;
  max_rank?: number;
  min_completeness?: number;
  sort?: 'relevance' | 'nirf' | 'nirf_rank' | 'name' | 'name_asc' | 'name_desc' | 'completeness';
  page?: number;
  limit?: number;
}

export interface CollegeSuggestion {
  id: string;
  aisheCode: string;
  slug: string;
  name: string;
  city: string;
  district: string;
  state: string;
  institutionCategory: string;
  collegeType: string;
  latestNirfRank: number | null;
  dataCompletenessScore: number;
}

export interface CollegeDataQuality {
  completeness_score: number;
  has_fees: boolean;
  has_placements: boolean;
  has_cutoffs: boolean;
  streams_source: string | null;
}

export interface CollegeSummaryItem {
  id: string;
  aisheCode: string;
  slug: string;
  name: string;
  city: string;
  district: string;
  state: string;
  institutionCategory: string;
  type?: string;
  collegeType?: string;
  management: string;
  yearEstablished: number | null;
  streams: string[];
  latestNirfRank: number | null;
  latestNirfBand?: string | null;
  latestNirfYear?: number | null;
  isNirfRanked: boolean;
  aicteApproved: boolean;
  data_quality?: CollegeDataQuality;
  dataCompletenessScore?: number;
  annualFee?: number | null;
  medianSalary?: number | null;
}

export interface CollegeSearchResponseData {
  items: CollegeSummaryItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  appliedFilters: Record<string, any>;
}

export interface FilterOptionsData {
  totals: {
    totalInstitutions: number;
    nirfRankedCount: number;
  };
  states: Array<{ state: string; count: number }>;
  categories: Array<{ category: string; count: number }>;
  type?: Array<{ category: string; count: number }>;
  streams: Array<{ stream: string; count: number }>;
  management: Array<{ management: string; count: number }>;
  nirfDisciplines: Array<{ category: string; count: number }>;
}

export interface ProvenanceMetric {
  value: any;
  academic_year?: string | number;
  year?: number;
  source_name: string;
  source_url?: string | null;
  verified_status: 'verified' | 'unverified' | 'disputed' | string;
}

export interface CollegeRankingItem extends ProvenanceMetric {
  id: string;
  rankingBody: string;
  category: string;
  rank: number | null;
  rankNumeric: number | null;
  rank_band: string | null;
  rankBand: string | null;
  score: number | null;
}

export interface CollegePlacementItem extends ProvenanceMetric {
  id: string;
  academicYear: string;
  medianPackageInr: number | null;
  averagePackageInr: number | null;
  highestPackageInr: number | null;
  studentsPlaced: number | null;
  studentsGraduated: number | null;
  placementRate: number | null;
}

export interface CollegeProgramItem {
  id: string;
  name: string;
  degreeLevel: string;
  stream: string;
  specialization?: string | null;
  durationYears: number | null;
  intake: number | null;
  entranceExams: string[];
}

export interface CollegeFeeItem extends ProvenanceMetric {
  id: string;
  academicYear: string;
  feeType: string;
  studentCategory: string;
  amountInr: number;
}

export interface CollegeCutoffItem extends ProvenanceMetric {
  id: string;
  academicYear: string;
  programName: string;
  exam: string;
  counsellingBody: string;
  year: number;
  round: number;
  quota: string;
  seatCategory: string;
  openingRank: number | null;
  closingRank: number;
}

export interface CollegeDetail {
  id: string;
  aisheCode: string;
  slug: string;
  name: string;
  state: string;
  district: string;
  city: string;
  pincode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  websiteUrl?: string | null;
  yearEstablished?: number | null;
  collegeType?: string | null;
  management?: string | null;
  institutionCategory?: string | null;
  streams: string[];
  latestNirfRank?: number | null;
  latestNirfBand?: string | null;
  latestNirfYear?: number | null;
  isNirfRanked?: boolean;
  aicteApproved?: boolean;
  aicteApprovalYear?: number | null;
  dataCompletenessScore?: number;
  rankings: CollegeRankingItem[];
  placements: CollegePlacementItem[];
  programs: CollegeProgramItem[];
  fees: CollegeFeeItem[];
  cutoffs: CollegeCutoffItem[];
}

export interface UserShortlistItem {
  shortlistId: string;
  note: string | null;
  savedAt: string;
  collegeId: string;
  aisheCode: string;
  slug: string;
  name: string;
  city: string;
  district: string;
  state: string;
  institutionCategory: string;
  latestNirfRank: number | null;
  latestNirfYear: number | null;
  isNirfRanked: boolean;
  dataCompletenessScore: number;
}

// ── 1. Smart Search (Prompt 7 & 11) ──────────────────────────────────────────

export interface SmartSearchInterpretation {
  stream?: string | null;
  states?: string[];
  city?: string | null;
  budgetMaxInr?: number | null;
  exam?: string | null;
  rank?: number | null;
  collegeType?: 'Government' | 'Private' | null;
  management?: string | null;
  keywords?: string[];
  intent?: string;
}

export interface SmartSearchResponse {
  success: boolean;
  query: string;
  interpretation: SmartSearchInterpretation;
  mode: 'hybrid' | 'sql_only' | 'fallback';
  ai_mode: 'llm' | 'fallback';
  count: number;
  results: CollegeSummaryItem[];
}

// ── 2. Profile Wizard & Recommendations (Prompt 6 & 11) ──────────────────────

export interface PriorityWeights {
  placements: number;
  ranking: number;
  affordability: number;
  location: number;
  brand: number;
}

export interface StudentProfileInput {
  stream: string;
  course?: string | null;
  entranceExam?: string | null;
  examRank?: number | null;
  examPercentile?: number | null;
  examScore?: number | null;
  category?: 'general' | 'obc' | 'sc' | 'st' | 'ews' | string;
  homeState?: string | null;
  preferredStates?: string[];
  maxAnnualBudgetInr?: number | null;
  hostelNeeded?: boolean;
  priorityWeights?: PriorityWeights;
  careerGoals?: string | null;
}

export interface AdvisorRecommendationItem {
  college: CollegeSummaryItem;
  match_score: number;
  confidence: number;
  confidenceLabel?: 'Low' | 'Medium' | 'High';
  match_reasons: string[];
  tradeoffs: string[];
  unknowns: string[];
  sources: string[];
}

export interface RecommendationsResponse {
  success: boolean;
  ai_mode: 'gemini' | 'groq' | 'fallback';
  count: number;
  latency_ms: number;
  hallucinations_neutralized: number;
  recommendations: AdvisorRecommendationItem[];
}

// ── 3. Advisor Chat (Prompt 9 & 11) ──────────────────────────────────────────

export interface ChatSourceItem {
  name?: string;
  source_name?: string;
  academic_year?: string | number;
  year?: string | number;
  url?: string | null;
  title?: string;
}

export interface AdvisorChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  toolNames?: string[];
  collegeCards?: CollegeSummaryItem[];
  comparisonData?: any;
  sources?: ChatSourceItem[];
  followUpSuggestions?: string[];
  isStreaming?: boolean;
  createdAt?: string;
}

export interface AdvisorConversationSummary {
  id: string;
  title: string;
  collegeSlug?: string | null;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

// ── 4. College Predictor (Prompt 8 & 11) ──────────────────────────────────────

export interface PredictorInput {
  exam: string;
  rank: number;
  category: string;
  homeState: string;
  genderPool?: 'Gender-Neutral' | 'Female-only';
  quota?: string;
  preferredStreams?: string[];
  preferredStates?: string[];
  branchKeywords?: string[];
}

export interface PredictorCutoffYearItem {
  year: number;
  closing_rank: number;
  opening_rank?: number | null;
  round: number;
  source?: string;
}

export interface PredictorResultItem {
  id: string;
  collegeId?: string;
  college: {
    id: string;
    name: string;
    slug: string;
    city?: string | null;
    district?: string | null;
    state: string;
    college_type?: string | null;
    institution_category?: string | null;
    latest_nirf_rank?: number | null;
  };
  programme: string;
  exam: string;
  quota: string;
  seatCategory: string;
  closingRank: number;
  openingRank?: number | null;
  year: number;
  round: number;
  bucket: 'safe' | 'target' | 'reach';
  trend: 'up' | 'down' | 'flat' | 'insufficient_data';
  calculation_explanation: string;
  historical_cutoffs?: PredictorCutoffYearItem[];
}

export interface PredictorResponseData {
  summary: {
    total_viable: number;
    safe_count: number;
    target_count: number;
    reach_count: number;
  };
  buckets: {
    safe: PredictorResultItem[];
    target: PredictorResultItem[];
    reach: PredictorResultItem[];
  };
  disclaimer: string;
  ai_strategy_advice?: string;
  ai_mode?: string;
  not_available?: boolean;
  available_exams?: string[];
  exam?: string;
}

// ── 5. Compare Matrix (Prompt 4 & 11) ────────────────────────────────────────

export interface CompareRankingItem {
  value: string;
  year: number;
  category: string;
  rank: number | null;
  score: number | null;
  source_name: string;
  verified_status: string;
}

export interface ComparePlacementItem {
  value: number;
  academic_year: string;
  medianPackageInr: number | null;
  averagePackageInr: number | null;
  highestPackageInr: number | null;
  placementRate: number | null;
  source_name: string;
  verified_status: string;
}

export interface CompareMatrixData {
  colleges: CollegeDetail[];
  matrix: {
    rankings: Record<string, Record<string, CompareRankingItem | null>>;
    placements: Record<string, ComparePlacementItem | null>;
  };
}
