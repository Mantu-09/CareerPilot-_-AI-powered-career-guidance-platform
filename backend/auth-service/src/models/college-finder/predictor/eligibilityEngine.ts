/**
 * College Finder — Eligibility Engine (Predictor v2)
 *
 * Pure, unit-tested functions determining exact (quota, seat_type, gender_pool)
 * combinations for student profiles.
 *
 * Official Governance Citations:
 *   1. JoSAA Business Rules (2022-2026):
 *      - Rule 42: IIT eligibility strictly requires qualified JEE (Advanced) rank. Quota is always 'AI'.
 *      - Rule 43-44: NIT Home State (HS) vs Other State (OS) determined by candidate's Class XII schooling state.
 *      - Rule 45: IIITs and GFTIs primary quota is All India (AI), with state-specific quotas where notified.
 *      - Rule 46: Female Supernumerary Quota: Female candidates are eligible for both Gender-Neutral and Female-only pools.
 *      - Rule 47: Category Allocation: OPEN seats are unreserved and open to all categories. Reserved category
 *                 candidates are eligible for both OPEN and their respective category seats.
 *      - Rule 48: PwD Reservation: PwD candidates are eligible for PwD seats matching their category as well as
 *                 non-PwD seats. Non-PwD candidates are strictly barred from PwD seats.
 *   2. MCC NEET UG Information Bulletin (2024-2026):
 *      - Section 3.1: 15% All India Quota (AIQ) open to all states.
 *      - Section 3.2: Central Institutes / AIIMS / JIPMER 'Open Seat Quota' open to all candidates on AIR merit.
 *      - Section 3.3: Institutional/State quotas (DU, IPU) require 11th/12th schooling in Delhi.
 *      - Section 4.1: MCC seats use All India Rank (AIR / common_rank) across all categories.
 */

import { normalizeStateName } from '../constants';

export type CandidateCategory = 'OPEN' | 'GEN-EWS' | 'OBC-NCL' | 'SC' | 'ST';
export type CandidateGender = 'male' | 'female' | 'other';

export interface StudentProfile {
  exam: string; // 'JEE-Main', 'JEE-Advanced', 'NEET-UG', 'MHT-CET', 'TNEA', etc.
  rank?: number; // Common Rank List (CRL) or All India Rank (AIR)
  score?: number | null; // e.g. TNEA aggregate score out of 200
  rankKind?: 'rank' | 'score' | 'percentile';
  category: CandidateCategory | string;
  gender: CandidateGender | string;
  domicileState: string; // State of Class XII schooling
  isPwD: boolean;
  categoryRank?: number | null;
  stateQuota?: string | null;
  homeUniversity?: string | null;
  subReservations?: string[];
}

export interface CutoffTargetContext {
  collegeName?: string;
  collegeState?: string;
  instituteType?: 'IIT' | 'NIT' | 'IIIT' | 'GFTI' | 'AIIMS' | 'CENTRAL_UNIV' | 'STATE_COLLEGE' | 'OTHER' | string;
  counsellingBody?: string;
  quota: string;
  seatType: string;
  genderPool: string;
  rankKind?: 'rank' | 'score' | 'percentile';
  openingRank?: number | null;
  closingRank?: number | null;
  openingScore?: number | null;
  closingScore?: number | null;
  rankBasis?: 'common_rank' | 'category_rank' | null;
}

export interface EligibilityResult {
  eligible: boolean;
  reason?: string;
  effectiveRank?: number | null;
  effectiveScore?: number | null;
  rankBasisUsed?: 'common_rank' | 'category_rank';
  metricUsed?: 'rank' | 'score' | 'percentile';
}

export interface EligiblePool {
  quota: string;
  seatType: string;
  genderPool: string;
  rankBasis: 'common_rank' | 'category_rank';
}

// ── Canonical Normalizations ──────────────────────────────────────────────────

export function normalizeCategory(cat: string): CandidateCategory {
  const c = (cat || '').trim().toUpperCase();
  if (c === 'OPEN' || c === 'GEN' || c === 'GENERAL') return 'OPEN';
  if (c === 'GEN-EWS' || c === 'EWS') return 'GEN-EWS';
  if (c === 'OBC-NCL' || c === 'OBC' || c === 'OBC_NCL') return 'OBC-NCL';
  if (c === 'SC') return 'SC';
  if (c === 'ST') return 'ST';
  return 'OPEN';
}

export function normalizeGender(gender: string): CandidateGender {
  const g = (gender || '').trim().toLowerCase();
  if (g === 'female' || g === 'f') return 'female';
  if (g === 'male' || g === 'm') return 'male';
  return 'other';
}

export function isSeatTypePwD(seatType: string): boolean {
  return seatType.toUpperCase().includes('(PWD)') || seatType.toUpperCase().includes('PWD');
}

export function extractBaseCategory(seatType: string): CandidateCategory {
  const s = seatType.toUpperCase().replace(/\(PWD\)/g, '').replace(/PWD/g, '').trim();
  if (s === 'OPEN' || s === 'GEN' || s === 'GENERAL') return 'OPEN';
  if (s === 'GEN-EWS' || s === 'EWS') return 'GEN-EWS';
  if (s === 'OBC-NCL' || s === 'OBC') return 'OBC-NCL';
  if (s === 'SC') return 'SC';
  if (s === 'ST') return 'ST';
  return 'OPEN';
}

// ── Pure Rule Checks ──────────────────────────────────────────────────────────

/**
 * Check exam eligibility for institution type.
 * JoSAA Rule 42: Only candidates with qualified JEE (Advanced) rank can apply to IITs.
 */
export function checkExamEligibility(
  exam: string,
  instituteType?: string,
  collegeName?: string,
): { eligible: boolean; reason?: string } {
  const normalizedExam = (exam || '').trim().toUpperCase();
  const isIIT =
    instituteType?.toUpperCase() === 'IIT' ||
    (collegeName && /\b(IIT|Indian Institute of Technology)\b/i.test(collegeName));

  if (isIIT) {
    if (normalizedExam !== 'JEE-ADVANCED' && normalizedExam !== 'JEE ADVANCED' && normalizedExam !== 'ADVANCED') {
      return {
        eligible: false,
        reason: 'JoSAA Rule 42: IIT seats require a qualified JEE (Advanced) rank. JEE (Main) ranks cannot be used for IITs.',
      };
    }
  }

  return { eligible: true };
}

/**
 * Check Quota Eligibility based on Home State and College State.
 * JoSAA Rules 43-45:
 *   - 'AI' (All India) is open to all states.
 *   - 'OS' (Other State) is open to candidates whose schooling state != college state.
 *   - 'HS' (Home State) is open ONLY to candidates whose schooling state == college state.
 *   - 'JK', 'LA', 'GO' special quotas for Jammu & Kashmir, Ladakh, and Goa.
 * MCC Section 3:
 *   - 'All India' and 'Open Seat Quota' open to all states.
 *   - Institutional quotas (e.g. 'Delhi University Quota') require schooling state == Delhi.
 */
export function checkQuotaEligibility(
  quota: string,
  domicileState: string,
  collegeState?: string,
): { eligible: boolean; reason?: string } {
  const q = (quota || '').trim().toUpperCase();
  const userState = normalizeStateName(domicileState || '');
  const targetState = normalizeStateName(collegeState || '');

  // 1. Universal All India Quotas
  if (
    q === 'AI' ||
    q === 'ALL INDIA' ||
    q === 'OPEN SEAT QUOTA' ||
    q === 'CENTRAL UNIVERSITIES' ||
    q === 'DEEMED/PAID SEATS' ||
    q === 'MANAGEMENT/PAID SEATS' ||
    q === 'NON-RESIDENT INDIAN'
  ) {
    return { eligible: true };
  }

  // 2. Home State Quota
  if (q === 'HS' || q === 'HOME STATE' || q === 'HOME_STATE') {
    if (!targetState) {
      // If college state is unknown, do not prematurely reject, but allow
      return { eligible: true };
    }
    if (userState === targetState) {
      return { eligible: true };
    }
    return {
      eligible: false,
      reason: `JoSAA Rule 43: Home State (HS) quota requires Class XII state (${userState}) to match the institute state (${targetState}).`,
    };
  }

  // 3. Other State Quota
  if (q === 'OS' || q === 'OTHER STATE' || q === 'OTHER_STATE') {
    if (!targetState) {
      return { eligible: true };
    }
    if (userState !== targetState) {
      return { eligible: true };
    }
    return {
      eligible: false,
      reason: `JoSAA Rule 44: Other State (OS) quota requires Class XII state (${userState}) to be different from institute state (${targetState}). Candidate qualifies for Home State instead.`,
    };
  }

  // 4. Special Regional Quotas
  if (q === 'JK' || q === 'JAMMU & KASHMIR' || q === 'JK QUOTA') {
    if (userState === 'jammu and kashmir') {
      return { eligible: true };
    }
    return { eligible: false, reason: 'JK quota reserved for candidates from Jammu & Kashmir.' };
  }

  if (q === 'LA' || q === 'LADAKH') {
    if (userState === 'ladakh') {
      return { eligible: true };
    }
    return { eligible: false, reason: 'LA quota reserved for candidates from Ladakh.' };
  }

  if (q === 'GO' || q === 'GOA') {
    if (userState === 'goa') {
      return { eligible: true };
    }
    return { eligible: false, reason: 'GO quota reserved for candidates from Goa.' };
  }

  // 5. MCC Institutional Quotas (e.g. DU, IPU)
  if (q.includes('DELHI UNIVERSITY') || q.includes('IP UNIVERSITY') || q.includes('DU QUOTA')) {
    if (userState === 'delhi') {
      return { eligible: true };
    }
    return {
      eligible: false,
      reason: `MCC Bulletin Section 3.3: ${quota} requires Class XI-XII schooling in Delhi.`,
    };
  }

  // 6. Medical 85% State Quota & State Level Engineering Quotas (Phase 9)
  if (q.includes('STATE QUOTA 85%') || q.includes('85%') || q === 'STATE LEVEL' || q === 'STATE_LEVEL') {
    if (!targetState) return { eligible: true };
    if (userState === targetState) {
      return { eligible: true };
    }
    return {
      eligible: false,
      reason: `State Quota Rule: ${quota} requires candidate domicile state (${userState}) to match institute state (${targetState}).`,
    };
  }

  // 7. Maharashtra Home University vs Other than Home University
  if (q === 'HOME UNIVERSITY' || q === 'HU') {
    const effTargetState = targetState || 'maharashtra';
    if (userState !== effTargetState) {
      return {
        eligible: false,
        reason: `MHT-CET Rule 7.1: Home University quota requires candidate to be a domicile of ${effTargetState}.`,
      };
    }
    return { eligible: true };
  }

  if (q === 'OTHER THAN HOME UNIVERSITY' || q === 'OHU') {
    const effTargetState = targetState || 'maharashtra';
    if (userState !== effTargetState) {
      return {
        eligible: false,
        reason: `MHT-CET Rule 7.2: Other than Home University quota requires Maharashtra state candidate eligibility.`,
      };
    }
    return { eligible: true };
  }

  // 8. Karnataka Article 371-J (Hyderabad-Karnataka)
  if (q.includes('HYDERABAD-KARNATAKA') || q.includes('371-J') || q.includes('(HK)') || q === 'HK' || q === 'GM_HK') {
    if (userState !== 'karnataka') {
      return {
        eligible: false,
        reason: `KEA Bulletin Chapter 7 (Art 371-J): Hyderabad-Karnataka reservation requires Karnataka state eligibility.`,
      };
    }
    return { eligible: true };
  }

  // Default: if quota name is unrecognized, default to allowing with warning
  return { eligible: true };
}

/**
 * Check Gender Pool Eligibility.
 * JoSAA Rule 46:
 *   - 'Gender-Neutral' open to all.
 *   - 'Female-only (including Supernumerary)' strictly for female candidates.
 */
export function checkGenderPoolEligibility(
  genderPool: string,
  candidateGender: string,
): { eligible: boolean; reason?: string } {
  const pool = (genderPool || '').trim().toLowerCase();
  const gender = normalizeGender(candidateGender);

  const isFemalePool = pool.includes('female-only') || pool.includes('female only') || pool.includes('supernumerary');

  if (isFemalePool) {
    if (gender === 'female') {
      return { eligible: true };
    }
    return {
      eligible: false,
      reason: 'JoSAA Rule 46: Female-only (including Supernumerary) pool is restricted strictly to female candidates.',
    };
  }

  // Gender-Neutral pool is open to male, female, and other
  return { eligible: true };
}

/**
 * Check Seat Type / Category & PwD Eligibility.
 * JoSAA Rules 47 & 48:
 *   - OPEN seats: open to all candidates (OPEN, GEN-EWS, OBC-NCL, SC, ST).
 *   - Reserved category seats: candidate category must match base category of seat.
 *   - PwD seats: candidate must have isPwD === true.
 *   - Non-PwD seats: open to both PwD and non-PwD candidates.
 */
export function checkCategoryAndPwDEligibility(
  seatType: string,
  candidateCategory: string,
  isPwD: boolean,
): { eligible: boolean; reason?: string } {
  const normSeat = (seatType || '').trim().toUpperCase();
  const userCat = normalizeCategory(candidateCategory);
  const seatIsPwD = isSeatTypePwD(normSeat);
  const baseSeatCat = extractBaseCategory(normSeat);

  // 1. PwD Check: JoSAA Rule 48
  if (seatIsPwD && !isPwD) {
    return {
      eligible: false,
      reason: `JoSAA Rule 48: Seat type "${seatType}" is reserved for Persons with Benchmark Disabilities (PwD).`,
    };
  }

  // 2. Base Category Check: JoSAA Rule 47
  // OPEN seats are open to all candidates
  if (baseSeatCat === 'OPEN') {
    return { eligible: true };
  }

  // Reserved seat requires exact category match
  if (userCat === baseSeatCat) {
    return { eligible: true };
  }

  return {
    eligible: false,
    reason: `JoSAA Rule 47: Seat type "${seatType}" requires category ${baseSeatCat}. Candidate belongs to ${userCat}.`,
  };
}

/**
 * Check Rank Basis & Effective Rank.
 * JoSAA:
 *   - OPEN seats: closing ranks are Common Rank List (CRL).
 *   - Category seats (GEN-EWS, OBC-NCL, SC, ST, PwD): closing ranks are Category Ranks.
 *   - If seat requires category_rank and candidate has no categoryRank, they cannot be evaluated against this seat.
 * MCC:
 *   - All seats use common_rank (All India Rank).
 */
export function resolveEffectiveRank(
  profile: StudentProfile,
  target: CutoffTargetContext,
): { effectiveRank: number | null; rankBasis: 'common_rank' | 'category_rank'; reason?: string } {
  const baseCat = extractBaseCategory(target.seatType);
  const isReservedSeat = baseCat !== 'OPEN' || isSeatTypePwD(target.seatType);

  // If explicit rank_basis is provided on the cutoff record:
  if (target.rankBasis === 'common_rank') {
    return { effectiveRank: profile.rank ?? null, rankBasis: 'common_rank' };
  }

  if (target.rankBasis === 'category_rank') {
    if (profile.categoryRank && profile.categoryRank > 0) {
      return { effectiveRank: profile.categoryRank, rankBasis: 'category_rank' };
    }
    return {
      effectiveRank: null,
      rankBasis: 'category_rank',
      reason: `Seat type "${target.seatType}" cutoffs are based on category rank, but candidate did not supply categoryRank.`,
    };
  }

  // Fallback heuristic based on JoSAA standard conventions:
  // If exam is JoSAA/JEE: OPEN seats are common_rank; Reserved seats are category_rank
  const isJee = (profile.exam || '').toUpperCase().includes('JEE');
  if (isJee && isReservedSeat) {
    if (profile.categoryRank && profile.categoryRank > 0) {
      return { effectiveRank: profile.categoryRank, rankBasis: 'category_rank' };
    }
    return {
      effectiveRank: null,
      rankBasis: 'category_rank',
      reason: `JoSAA reserved seat "${target.seatType}" cutoffs use Category Rank. Candidate did not provide categoryRank.`,
    };
  }

  // For NEET UG or unreserved OPEN seats: use Common Rank (AIR / CRL)
  return { effectiveRank: profile.rank ?? null, rankBasis: 'common_rank' };
}

// ── Master Eligibility Evaluator ──────────────────────────────────────────────

/**
 * Evaluates whether a student profile is eligible for a target cutoff context.
 * Returns { eligible, effectiveRank, rankBasisUsed, reason }.
 */
export function isCandidateEligible(
  profile: StudentProfile,
  target: CutoffTargetContext,
): EligibilityResult {
  // 0. Metric isolation check (Rank vs Score)
  const targetMetric = target.rankKind || 'rank';
  const profileMetric = profile.rankKind || (profile.score !== undefined && profile.score !== null ? 'score' : 'rank');

  if (targetMetric !== profileMetric) {
    return {
      eligible: false,
      reason: `Metric mismatch: Target cutoff is ${targetMetric}-based, but student profile is ${profileMetric}-based. Scores and ranks cannot be mixed.`,
      metricUsed: targetMetric,
    };
  }

  // 1. Exam check
  const examCheck = checkExamEligibility(profile.exam, target.instituteType, target.collegeName);
  if (!examCheck.eligible) {
    return { eligible: false, reason: examCheck.reason };
  }

  // 2. Quota check
  const quotaCheck = checkQuotaEligibility(target.quota, profile.domicileState, target.collegeState);
  if (!quotaCheck.eligible) {
    return { eligible: false, reason: quotaCheck.reason };
  }

  // 2b. State sub-reservation & area quota checks (Phase 9)
  const isHkQuota = (target.quota || '').toUpperCase().includes('371-J') || (target.quota || '').toUpperCase().includes('(HK)');
  if (isHkQuota) {
    const hasHkSubRes = profile.subReservations?.some((r) => r.toUpperCase() === 'HK');
    if (!hasHkSubRes) {
      return {
        eligible: false,
        reason: 'Article 371-J (HK) quota requires student to claim Hyderabad-Karnataka reservation in subReservations.',
      };
    }
  }

  if (
    (target.quota === 'Home University' || target.quota === 'HU') &&
    profile.homeUniversity &&
    profile.homeUniversity !== 'Home University'
  ) {
    return {
      eligible: false,
      reason: `Student selected area quota '${profile.homeUniversity}', cannot claim Home University seats.`,
    };
  }

  // 3. Gender pool check
  const genderCheck = checkGenderPoolEligibility(target.genderPool, profile.gender);
  if (!genderCheck.eligible) {
    return { eligible: false, reason: genderCheck.reason };
  }

  // 4. Category & PwD check
  const catCheck = checkCategoryAndPwDEligibility(target.seatType, profile.category, profile.isPwD);
  if (!catCheck.eligible) {
    return { eligible: false, reason: catCheck.reason };
  }

  // 5. Score vs Rank resolution
  if (targetMetric === 'score') {
    if (profile.score === undefined || profile.score === null) {
      return {
        eligible: false,
        reason: 'Score-based counselling requires score, but none was provided in student profile.',
        metricUsed: 'score',
      };
    }
    return {
      eligible: true,
      effectiveScore: profile.score,
      metricUsed: 'score',
    };
  }

  // Rank basis resolution
  const rankRes = resolveEffectiveRank(profile, target);
  if (rankRes.effectiveRank === null) {
    return {
      eligible: false,
      reason: rankRes.reason,
      rankBasisUsed: rankRes.rankBasis,
      metricUsed: 'rank',
    };
  }

  return {
    eligible: true,
    effectiveRank: rankRes.effectiveRank,
    rankBasisUsed: rankRes.rankBasis,
    metricUsed: 'rank',
  };
}

/**
 * Given a student profile and optional college context, enumerates all valid
 * (quota, seatType, genderPool) combinations that the student can compete for.
 */
export function getEligibleCombinations(
  profile: StudentProfile,
  collegeState?: string,
  instituteType?: string,
): EligiblePool[] {
  const normCat = normalizeCategory(profile.category);
  const normGen = normalizeGender(profile.gender);
  const userState = normalizeStateName(profile.domicileState || '');
  const targetState = normalizeStateName(collegeState || '');

  // 1. Quotas
  const quotas: string[] = ['AI'];
  if (targetState) {
    if (userState === targetState) {
      quotas.push('HS');
    } else {
      quotas.push('OS');
    }
  } else {
    quotas.push('HS', 'OS');
  }

  // 2. Gender pools
  const genderPools: string[] = ['Gender-Neutral'];
  if (normGen === 'female') {
    genderPools.push('Female-only (including Supernumerary)');
  }

  // 3. Seat types
  const seatTypes: Array<{ seatType: string; rankBasis: 'common_rank' | 'category_rank' }> = [
    { seatType: 'OPEN', rankBasis: 'common_rank' },
  ];

  if (profile.isPwD) {
    seatTypes.push({ seatType: 'OPEN (PwD)', rankBasis: 'category_rank' });
  }

  if (normCat !== 'OPEN') {
    const catStr = normCat === 'GEN-EWS' ? 'EWS' : normCat;
    seatTypes.push({ seatType: catStr, rankBasis: 'category_rank' });

    if (profile.isPwD) {
      seatTypes.push({ seatType: `${catStr} (PwD)`, rankBasis: 'category_rank' });
    }
  }

  // 4. Cross product
  const result: EligiblePool[] = [];
  for (const q of quotas) {
    for (const st of seatTypes) {
      for (const gp of genderPools) {
        // Filter out category_rank pools if candidate has no categoryRank
        if (st.rankBasis === 'category_rank' && (!profile.categoryRank || profile.categoryRank <= 0)) {
          continue;
        }
        result.push({
          quota: q,
          seatType: st.seatType,
          genderPool: gp,
          rankBasis: st.rankBasis,
        });
      }
    }
  }

  return result;
}
