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
  naacAccreditedOnly?: boolean | string;
  nbaAccreditedOnly?: boolean | string;
  min_rank?: number;
  max_rank?: number;
  min_completeness?: number;
  sort?: 'relevance' | 'nirf' | 'nirf_rank' | 'name' | 'name_asc' | 'name_desc' | 'completeness';
  page?: number;
  limit?: number;
  branch?: string;
  offer?: string;
}

export interface OfferFacetItem {
  key: string;
  label: string;
  collegeCount: number;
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
  has_naac?: boolean;
  has_nba?: boolean;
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

export interface ProgramIntakeHistoryItem {
  academicYear: string;
  intake: number;
  intakePrevious?: number | null;
  status: string;
  flags?: Record<string, any>;
}

export interface CollegeProgramItem {
  id: string;
  name: string;
  canonicalName?: string | null;
  degreeLevel: string;
  stream: string;
  specialization?: string | null;
  durationYears: number | null;
  intake: number | null;
  intakeCurrent?: number | null;
  intakePrevious?: number | null;
  affiliatingBody?: string | null;
  status?: string;
  flags?: Record<string, any>;
  academicYear?: string | null;
  verifiedStatus?: string | null;
  entranceExams: string[];
  intakeHistory?: ProgramIntakeHistoryItem[] | null;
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
  accreditations?: AccreditationItem[];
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
  verifiedMarker?: any;
  language?: string;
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
  rank?: number;
  score?: number;
  rankKind?: 'rank' | 'score' | 'percentile';
  counsellingBody?: string;
  categoryRank?: number;
  stateQuota?: string;
  homeUniversity?: string;
  subReservations?: string[];
  category: string;
  homeState: string;
  genderPool?: 'Gender-Neutral' | 'Female-only';
  quota?: string;
  preferredStreams?: string[];
  preferredStates?: string[];
  branchKeywords?: string[];
}

export type ProbabilityBand = 'very_likely' | 'likely' | 'borderline' | 'unlikely' | 'long_shot' | 'insufficient_data';
export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'insufficient_data';

export interface WhatIfScenarioItem {
  scenarioType: string;
  description: string;
  rankDelta?: number;
  newRank?: number;
  newProbability: number;
  newProbabilityPercent: number;
  newBand: ProbabilityBand;
  bandLabel: string;
  probabilityDelta: number;
}

export interface PredictorV2ResultItem {
  college: {
    id: string;
    name: string;
    slug: string;
    state: string;
    district?: string | null;
    city?: string | null;
    college_type?: string | null;
    management?: string | null;
    latest_nirf_rank?: number | null;
    nirf_category?: string | null;
  };
  programme: {
    id: string | null;
    name: string;
    stream?: string | null;
    degree_level?: string | null;
  };
  seat: {
    quota: string;
    seat_type: string;
    gender_pool: string;
    round: string;
    rank_basis: 'common_rank' | 'category_rank';
  };
  probability: {
    value: number;
    percent: number | null;
    band: ProbabilityBand;
    band_label: string;
    frequency_text?: string;
    confidence_level: ConfidenceLevel;
    confidence_score: number;
    how_we_calculated: string;
    is_sufficient_data: boolean;
  };
  model_params: {
    mu_log: number;
    sigma_log: number;
    trend_log: number;
    projected_median_rank: number;
    last_year_closing_rank: number;
    data_points_count: number;
    years_range: string;
    is_shrunk: boolean;
  };
  scenarios: WhatIfScenarioItem[];
  trust_receipt: {
    source: string;
    model_version: string;
    governance_notice: string;
  };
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
  status?: 'available' | 'insufficient_data' | 'profile_fit_only' | 'not_available' | 'model_version_mismatch';
  refused?: boolean;
  reason?: string;
  message?: string;
  redirect?: string;
  predictor_version?: string;
  model_version?: string;
  items_v2?: PredictorV2ResultItem[];
  summary: {
    total_viable: number;
    safe_count: number;
    target_count: number;
    reach_count: number;
    total_eligible?: number;
    very_likely_count?: number;
    likely_count?: number;
    borderline_count?: number;
    unlikely_count?: number;
    long_shot_count?: number;
    insufficient_data_count?: number;
    total_safe?: number;
    total_likely?: number;
    total_target?: number;
    total_reach?: number;
    excluded_missing_category_rank?: number;
    excluded_unknown_rank_basis?: number;
    notices?: string[];
  };
  buckets?: {
    safe: PredictorResultItem[];
    target: PredictorResultItem[];
    reach: PredictorResultItem[];
  };
  data?: any[];
  disclaimer: string;
  notices?: string[];
  missing_category_rank_notice?: string | null;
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


// ── 6. Phase 7: Accreditation & Scam Shield Types ─────────────────────────

export interface AccreditationItem {
  id: string;
  programId?: string | null;
  programName?: string | null;
  body: 'NAAC' | 'NBA' | 'NMC' | 'DCI' | 'BCI' | 'PCI' | 'COA' | 'INC';
  framework: string;
  grade?: string | null;
  cgpa?: number | null;
  status: string;
  mbglLevel?: number | null;
  cycle?: number | null;
  validFrom?: string | null;
  validTo?: string | null;
  sourceRef?: string | null;
  method?: string | null;
  confidence?: number | null;
  verifiedStatus?: string | null;
  isExpired?: boolean;
  displayStatus?: string;
  isTier1?: boolean;
  washingtonAccordEligible?: boolean;
  washingtonAccordStatement?: string;
}

export interface RecognitionStatusItem {
  name: string;
  status: 'Yes' | 'No' | 'Not checked' | 'Unknown' | 'Validity expired' | 'Not applicable' | 'Clean' | 'Appears on alert list' | 'Similar name, verify';
  detail: string;
  source: string;
  date: string;
  meta?: Record<string, any>;
}

export interface VerificationResult {
  college: {
    id: string | null;
    name: string;
    aisheCode: string | null;
    state: string | null;
    district: string | null;
    collegeType: string | null;
    management: string | null;
  } | null;
  query: string;
  sourceType: 'college_id' | 'college_name' | 'brochure_text';
  statusGrid: {
    aishe: RecognitionStatusItem;
    affiliatingUniversity: RecognitionStatusItem;
    ugc: RecognitionStatusItem;
    aicte: RecognitionStatusItem;
    naac: RecognitionStatusItem;
    nba: RecognitionStatusItem;
    statutory: RecognitionStatusItem;
    recognitionLists: RecognitionStatusItem;
  };
  verdict: {
    isRecognized: boolean;
    hasAlertFlag: boolean;
    isNearMissCaution: boolean;
    headline: string;
    summary: string;
    actionableAdvice: string;
  };
  officialLinks: Array<{ label: string; url: string }>;
  trustReceipt: {
    verifiedAt: string;
    checkedDatabases: string[];
    correctionSlaHours: number;
  };
}

export interface CorrectionSubmissionInput {
  collegeId?: string | null;
  entityType: string;
  entityId?: string | null;
  reporterName: string;
  reporterEmail: string;
  reporterRole?: string;
  subject: string;
  description: string;
  evidenceUrl?: string | null;
}

// ==========================================
// Phase 8: True Cost, Placements & ROI Types
// ==========================================

export interface PlacementItem {
  id: string;
  collegeId: string;
  academicYear: string;
  graduatingBatchYear: number;
  level: string;
  intake: number | null;
  lateralEntry: number | null;
  graduates: number;
  placed: number;
  placementRatePct: number;
  higherStudies: number;
  higherStudiesRatePct: number;
  medianSalaryInr: number;
  amountInWords: string | null;
  salaryWordsMatched: boolean;
  isLowPlacement: boolean;
  isSmallBatch: boolean;
  cautions: string[];
  selfDeclaredNotice: string;
  method: string | null;
  verifiedStatus: string;
}

export interface FeeComponentItem {
  id: string;
  component: 'tuition' | 'admission_one_time' | 'hostel' | 'mess' | 'exam' | 'caution_deposit' | 'other';
  amountInr: number;
  period: 'year' | 'semester' | 'one_time';
  categoryRule: string;
  quota: string | null;
  sourceRef: string | null;
  verifiedStatus: string;
}

export interface FeeWaiverRuleItem {
  categoryRule: string;
  waiverPct: number;
  condition: string;
  source: string;
}

export interface DegreeCostBreakdownItem {
  durationYears: number;
  tuitionAnnualInr: number | null;
  tuitionTotalInr: number | null;
  hostelAnnualInr: number | null;
  hostelTotalInr: number | null;
  messAnnualInr: number | null;
  messTotalInr: number | null;
  oneTimeTotalInr: number | null;
  userExtrasInr: number;
  totalCostInr: number | null;
  isComplete: boolean;
  missingComponents: string[];
  formula: string;
}

export interface LoanCalculatorResultItem {
  principalInr: number;
  downPaymentInr: number;
  annualInterestRatePct: number;
  monthlyInterestRate: number;
  tenureYears: number;
  tenureMonths: number;
  monthlyEmiInr: number;
  totalRepaymentInr: number;
  totalInterestInr: number;
  formula: string;
  assumptions: string[];
}

export interface RoiAnalysisResponseData {
  collegeId: string;
  collegeName: string;
  roi: {
    cost: DegreeCostBreakdownItem;
    loan: LoanCalculatorResultItem;
    medianSalaryInr: number | null;
    batchYear: number | null;
    level: string | null;
    yearsToRepayRatio: number | null;
    principalToSalaryRatio: number | null;
    fiveYearNetEarningsInr: number | null;
    tenYearNetEarningsInr: number | null;
    cautionFlags: string[];
    provenance: {
      placementSource: string;
      feeSource: string;
      selfDeclaredNotice: string;
    };
  } | null;
  honestyPanel: {
    medianVsAverageVsHighest: {
      title: string;
      highestExplainer: string;
      averageExplainer: string;
      medianExplainer: string;
    };
    placementRateReadingGuide: {
      title: string;
      formula: string;
      distinction: string;
      higherStudiesNote: string;
    };
  };
  claimUrl: string;
}
