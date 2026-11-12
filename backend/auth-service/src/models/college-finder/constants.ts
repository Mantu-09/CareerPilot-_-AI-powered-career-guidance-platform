/**
 * College Finder — Constants & Enums
 * Shared across all cf_* models and services.
 */

// ── Stream enum ──────────────────────────────────────────────
export const CF_STREAMS = [
  'engineering', 'medical', 'management', 'arts_science',
  'law', 'commerce', 'pharmacy', 'other',
] as const;
export type CfStream = typeof CF_STREAMS[number];

// ── Institution category ─────────────────────────────────────
export const CF_INSTITUTION_CATEGORIES = ['college', 'university', 'standalone'] as const;
export type CfInstitutionCategory = typeof CF_INSTITUTION_CATEGORIES[number];

// ── Degree levels ────────────────────────────────────────────
export const CF_DEGREE_LEVELS = ['diploma', 'ug', 'pg', 'phd', 'integrated', 'fellowship'] as const;
export type CfDegreeLevel = typeof CF_DEGREE_LEVELS[number];

// ── Fee types ────────────────────────────────────────────────
export const CF_FEE_TYPES = ['tuition', 'total_course', 'hostel', 'other'] as const;
export type CfFeeType = typeof CF_FEE_TYPES[number];

// ── Student categories ───────────────────────────────────────
export const CF_STUDENT_CATEGORIES = ['all', 'general', 'obc', 'sc', 'st', 'ews'] as const;
export type CfStudentCategory = typeof CF_STUDENT_CATEGORIES[number];

// ── Verified status ──────────────────────────────────────────
export const CF_VERIFIED_STATUSES = ['official_source', 'verified', 'unverified', 'disputed'] as const;
export type CfVerifiedStatus = typeof CF_VERIFIED_STATUSES[number];

// ── College status ───────────────────────────────────────────
export const CF_COLLEGE_STATUSES = ['active', 'hidden', 'duplicate'] as const;
export type CfCollegeStatus = typeof CF_COLLEGE_STATUSES[number];

// ── Import source types ──────────────────────────────────────
export const CF_SOURCE_TYPES = [
  'aishe', 'nirf', 'aicte',
  'csv_fees', 'csv_placements', 'csv_cutoffs', 'csv_programs',
] as const;
export type CfSourceType = typeof CF_SOURCE_TYPES[number];

// ── Import run statuses ──────────────────────────────────────
export const CF_IMPORT_STATUSES = ['running', 'completed', 'failed'] as const;
export type CfImportStatus = typeof CF_IMPORT_STATUSES[number];

// ── Match candidate statuses ─────────────────────────────────
export const CF_MATCH_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type CfMatchStatus = typeof CF_MATCH_STATUSES[number];

// ── Streams source ───────────────────────────────────────────
export const CF_STREAMS_SOURCES = ['verified', 'inferred_from_name'] as const;
export type CfStreamsSource = typeof CF_STREAMS_SOURCES[number];

// ── Change log actions ───────────────────────────────────────
export const CF_CHANGE_ACTIONS = ['create', 'update', 'delete', 'import', 'merge'] as const;
export type CfChangeAction = typeof CF_CHANGE_ACTIONS[number];

// ══════════════════════════════════════════════════════════════
// Indian States & Union Territories
// ══════════════════════════════════════════════════════════════

/**
 * Canonical list of 36 Indian states and union territories.
 * All values are lowercase.
 */
export const INDIAN_STATES_UTS = [
  // 28 States
  'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar',
  'chhattisgarh', 'goa', 'gujarat', 'haryana',
  'himachal pradesh', 'jharkhand', 'karnataka', 'kerala',
  'madhya pradesh', 'maharashtra', 'manipur', 'meghalaya',
  'mizoram', 'nagaland', 'odisha', 'punjab',
  'rajasthan', 'sikkim', 'tamil nadu', 'telangana',
  'tripura', 'uttar pradesh', 'uttarakhand', 'west bengal',
  // 8 Union Territories
  'andaman and nicobar islands', 'chandigarh',
  'dadra and nagar haveli and daman and diu',
  'delhi', 'jammu and kashmir', 'ladakh', 'lakshadweep', 'puducherry',
] as const;
export type IndianStateUT = typeof INDIAN_STATES_UTS[number];

/**
 * Maps common aliases / legacy names to their canonical form.
 * All keys are lowercase, trimmed.
 */
export const STATE_ALIAS_MAP: Record<string, IndianStateUT> = {
  // Legacy names
  'orissa': 'odisha',
  'pondicherry': 'puducherry',
  'uttaranchal': 'uttarakhand',
  // Jammu & Kashmir variants
  'jammu & kashmir': 'jammu and kashmir',
  'j&k': 'jammu and kashmir',
  'j & k': 'jammu and kashmir',
  // Delhi variants
  'nct of delhi': 'delhi',
  'new delhi': 'delhi',
  'nct delhi': 'delhi',
  // Andaman variants
  'andaman & nicobar islands': 'andaman and nicobar islands',
  'andaman and nicobar': 'andaman and nicobar islands',
  'a&n islands': 'andaman and nicobar islands',
  'a & n islands': 'andaman and nicobar islands',
  // Dadra variants
  'dadra and nagar haveli': 'dadra and nagar haveli and daman and diu',
  'dadra & nagar haveli and daman & diu': 'dadra and nagar haveli and daman and diu',
  'dadra & nagar haveli': 'dadra and nagar haveli and daman and diu',
  'daman and diu': 'dadra and nagar haveli and daman and diu',
  'daman & diu': 'dadra and nagar haveli and daman and diu',
  'd&d': 'dadra and nagar haveli and daman and diu',
  'dnhdd': 'dadra and nagar haveli and daman and diu',
  // AISHE official long-form (with leading "The")
  'the dadra and nagar haveli and daman and diu': 'dadra and nagar haveli and daman and diu',
  // Common misspellings / short forms
  'tamilnadu': 'tamil nadu',
  'telengana': 'telangana',
  'bengal': 'west bengal',
  'chattisgarh': 'chhattisgarh',
  'chhatisgarh': 'chhattisgarh',
  'arunachal': 'arunachal pradesh',
  'himachal': 'himachal pradesh',
  // Two-letter abbreviations
  'mp': 'madhya pradesh',
  'up': 'uttar pradesh',
  'ap': 'andhra pradesh',
  'hp': 'himachal pradesh',
};

/**
 * Normalizes a raw state/UT name to its canonical form.
 * Returns the canonical name or null if unrecognized.
 */
export function normalizeStateName(raw: string): IndianStateUT | null {
  const key = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!key) return null;
  // Direct match
  if ((INDIAN_STATES_UTS as readonly string[]).includes(key)) {
    return key as IndianStateUT;
  }
  // Alias match
  return STATE_ALIAS_MAP[key] ?? null;
}
