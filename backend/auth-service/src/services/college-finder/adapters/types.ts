/**
 * College Finder — State Counselling Adapter Framework (Phase 9)
 *
 * Core interfaces and types for the reusable adapter pattern supporting
 * state engineering and medical (85% state quota) counselling systems.
 */

export type StateStream = 'Engineering' | 'Medical' | 'Law' | 'Management' | 'CentralUniv' | 'ArtsScience' | 'Commerce';
export type CutoffMetricType = 'rank' | 'score' | 'percentile';

export interface StateCutoffFileDescriptor {
  state: string;
  counsellingBody: string;
  exam: string;
  stream: StateStream;
  year: number;
  round: string; // Normalized round identifier, e.g. "1", "2", "3"
  filePath: string;
  url?: string;
  format: 'html' | 'pdf' | 'csv' | 'json';
}

export interface RawStateCutoffRow {
  rawState?: string;
  counsellingBody?: string;
  instituteCode: string;
  instituteNameRaw: string;
  programCode?: string;
  programNameRaw: string;
  stateCategoryCode: string;
  quotaRaw?: string;
  genderPoolRaw?: string;
  openingRank?: number | null;
  closingRank?: number | null;
  openingScore?: number | null;
  closingScore?: number | null;
  rankKind: CutoffMetricType;
  cutoffMethod?: 'official' | 'derived_from_allotment';
  round: string;
  year: number;
}

export interface NormalisedStateCutoffRecord {
  collegeId: string;
  collegeName: string;
  programId: string | null;
  programNameRaw: string;
  exam: string;
  counsellingBody: string;
  year: number;
  round: string;
  quota: string;
  seatCategory: string; // Canonical category: OPEN, OBC-NCL, SC, ST, GEN-EWS
  genderPool: string;   // Gender-Neutral, Female-only
  rankKind: CutoffMetricType;
  cutoffMethod?: 'official' | 'derived_from_allotment';
  openingRank: number | null;
  closingRank: number | null;
  openingScore: number | null;
  closingScore: number | null;
  domicileRule: string;
  subReservation?: string | null;
  sourceId: string;
  docHash: string;
  sourceRef: string;
  method: string;
  confidence: number;
  verifiedStatus: string;
}

export interface CategoryMappingLookupResult {
  canonicalCategory: string;
  genderPool: string;
  quotaScope: string;
  subReservation?: string | null;
  citationRuleRef?: string | null;
}

export interface InstituteResolutionResult {
  collegeId?: string;
  collegeName?: string;
  method: 'exact_code' | 'exact_name' | 'trgm_similarity' | 'unresolved';
  confidence: number;
}

export interface StateValidationReport {
  totalRows: number;
  validRows: number;
  rejectedRows: Array<{
    row: RawStateCutoffRow;
    reason: string;
  }>;
  queueSize: number; // Unresolved institutes queued to cf_match_candidates
  scoreVsRankSafe: boolean;
}

export interface StateLoadOptions {
  isDryRun?: boolean;
  batchSize?: number;
}

export interface StateLoadResult {
  state: string;
  counsellingBody: string;
  year: number;
  round: string;
  rowsParsed: number;
  rowsLoaded: number;
  rowsQuarantined: number;
  sha256: string;
  importRunId: string;
}

export interface IStateCounsellingAdapter {
  readonly state: string;
  readonly counsellingBody: string;
  readonly exam: string;
  readonly stream: StateStream;
  readonly rankKind: CutoffMetricType;
  readonly scoreMax?: number; // e.g. 200 for TNEA

  /**
   * Discovers available official cutoff files for a given academic year.
   */
  discover(year: number): Promise<StateCutoffFileDescriptor[]>;

  /**
   * Fetches (if remote & allowed) or reads local archived raw cutoff file.
   */
  fetchOrIngest(descriptor: StateCutoffFileDescriptor): Promise<{
    rawBuffer: Buffer;
    sha256: string;
    filePath: string;
  }>;

  /**
   * Parses raw file buffer into un-normalised candidate rows.
   */
  parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]>;

  /**
   * Maps state-specific institute code or raw name to canonical AISHE/cf_colleges.
   */
  resolveInstitute(rawCode: string, rawName: string): Promise<InstituteResolutionResult>;

  /**
   * Maps state-specific category code (e.g. GOPENH, 2AG, BCM) to canonical category.
   */
  mapCategory(stateCategoryCode: string): CategoryMappingLookupResult;

  /**
   * Validates parsed rows (invariants: opening <= closing, bounds, score vs rank separation).
   */
  validate(rows: RawStateCutoffRow[]): StateValidationReport;

  /**
   * Idempotently loads valid records into cf_cutoffs.
   */
  load(
    rows: RawStateCutoffRow[],
    descriptor: StateCutoffFileDescriptor,
    options?: StateLoadOptions
  ): Promise<StateLoadResult>;
}
