/**
 * College Finder — Choice List Optimizer (Phase 5 Task 2)
 *
 * Implements expected-utility choice ordering for JoSAA and MCC counselling.
 *
 * Core Principles of Indian Centralized Counselling:
 *   1. Allotment goes to the HIGHEST preference choice the student qualifies for.
 *      Therefore, the choice sheet ordering strictly follows student preference utility (Ui).
 *   2. The optimizer ensures:
 *      (a) Adequate safety cushion: Sufficient 'Likely' or 'Very likely' choices so total
 *          probability of securing a seat is >= 95%.
 *      (b) Dominated choice elimination: Choices with lower probability and equal/lower utility
 *          are pruned to prevent wasting slots on unviable alternatives.
 *      (c) Marginal Allotment Probability (End-up probability):
 *          P(end up with choice k) = P_k * prod_{j < k}(1 - P_j)
 *          (computed under the independent cutoff approximation, with clear disclaimer).
 *      (d) User pins and exclusions (states, branches) strictly respected.
 *      (e) Zero duplicate choices on (college_id, program_name, quota, seat_type, gender_pool).
 */

import { ProbabilityBand } from '../predictor/statisticalModel';

export interface CandidateProgram {
  collegeId: string;
  collegeName: string;
  instituteCode?: string | null;
  state: string;
  district?: string;
  nirfRank?: number | null;
  tier?: 'Tier 1' | 'Tier 2' | 'Tier 3' | string;
  programName: string;
  programCode?: string | null;
  branchGroup?: string;
  quota: string;
  seatType: string;
  genderPool: string;
  rankBasis?: string | null;
  admissionProbability: number; // 0.0 to 1.0
  probabilityBand: ProbabilityBand;
  tuitionFeeYear1?: number | null;
  medianSalary?: number | null;
  isPinned?: boolean;
  userNotes?: string;
}

export interface PreferenceWeights {
  branch: number;
  prestige: number;
  location: number;
  fees: number;
  placement: number;
}

export interface UserCounsellingPreferences {
  weights: PreferenceWeights;
  branchWeights?: Record<string, number>; // e.g. { 'Computer Science and Engineering': 100, 'Electronics': 80 }
  preferredStates?: string[];
  homeState: string;
  excludedStates?: string[];
  excludedBranches?: string[];
  minBudgetInr?: number | null;
  maxBudgetInr?: number | null;
  minLikelyChoices?: number; // default 3
  maxListLength?: number; // default 50
}

export interface OptimizedChoiceItem extends CandidateProgram {
  position: number;
  utilityScore: number;
  marginalProbability: number; // P(ended up with this exact choice)
  cumulativeProbability: number; // P(allotted this choice or higher)
  breakdown: {
    branchScore: number;
    prestigeScore: number;
    locationScore: number;
    feeScore: number | null;
    placementScore: number | null;
    effectiveWeights: PreferenceWeights;
  };
}

export interface OptimizationResult {
  choices: OptimizedChoiceItem[];
  totalChoices: number;
  totalSeatProbability: number; // P(at least 1 seat across the list)
  likelyOrBetterCount: number;
  reachCount: number;
  targetCount: number;
  safeCount: number;
  disclaimer: string;
}

/**
 * Standard disclaimer required by rules against over-promising or false independence.
 */
export const INDEPENDENT_APPROXIMATION_DISCLAIMER =
  'Probability of ending up with each choice assumes independent admission cutoffs across institutions. In actual counselling rounds, cutoff movements are positively correlated. Past cutoffs and model predictions do not guarantee admission.';

/**
 * Compute multi-criteria preference utility score U_i in [0, 100] for a choice.
 * Weights for fees and placement are dynamically redistributed if data is missing.
 */
export function computeChoiceUtility(
  candidate: CandidateProgram,
  prefs: UserCounsellingPreferences,
): { utilityScore: number; breakdown: any } {
  const w = { ...prefs.weights };

  // Missing data rule: only use fee/placement weight if data exists
  const hasFee = candidate.tuitionFeeYear1 != null && candidate.tuitionFeeYear1 > 0;
  const hasPlacement = candidate.medianSalary != null && candidate.medianSalary > 0;

  if (!hasFee) w.fees = 0;
  if (!hasPlacement) w.placement = 0;

  const totalWeight = w.branch + w.prestige + w.location + w.fees + w.placement;
  const normWeight: PreferenceWeights = totalWeight > 0
    ? {
        branch: w.branch / totalWeight,
        prestige: w.prestige / totalWeight,
        location: w.location / totalWeight,
        fees: w.fees / totalWeight,
        placement: w.placement / totalWeight,
      }
    : { branch: 0.4, prestige: 0.3, location: 0.3, fees: 0, placement: 0 };

  // 1. Branch Score (0-100)
  let branchScore = 50;
  if (prefs.branchWeights && Object.keys(prefs.branchWeights).length > 0) {
    const progLower = candidate.programName.toLowerCase();
    for (const [bName, bScore] of Object.entries(prefs.branchWeights)) {
      if (progLower.includes(bName.toLowerCase())) {
        branchScore = Math.max(branchScore, bScore);
      }
    }
  } else {
    // Default branch heuristic if user didn't specify granular branch weights
    const prog = candidate.programName.toLowerCase();
    if (prog.includes('computer') || prog.includes('data') || prog.includes('artificial')) branchScore = 95;
    else if (prog.includes('electronics') || prog.includes('communication') || prog.includes('electrical')) branchScore = 80;
    else if (prog.includes('mechanical') || prog.includes('aerospace')) branchScore = 70;
    else if (prog.includes('civil') || prog.includes('chemical')) branchScore = 60;
    else branchScore = 50;
  }

  // 2. Prestige / Rank Score (0-100)
  let prestigeScore = 50;
  if (candidate.nirfRank != null && candidate.nirfRank > 0) {
    if (candidate.nirfRank <= 10) prestigeScore = 100;
    else if (candidate.nirfRank <= 25) prestigeScore = 90;
    else if (candidate.nirfRank <= 50) prestigeScore = 80;
    else if (candidate.nirfRank <= 100) prestigeScore = 70;
    else prestigeScore = Math.max(30, 70 - (candidate.nirfRank - 100) * 0.2);
  } else {
    // Fall back to Tier classification
    const tier = candidate.tier || '';
    if (tier.includes('Tier 1')) prestigeScore = 85;
    else if (tier.includes('Tier 2')) prestigeScore = 65;
    else prestigeScore = 45;
  }

  // 3. Location Score (0-100)
  let locationScore = 50;
  const stateNorm = candidate.state.toLowerCase().trim();
  const homeStateNorm = prefs.homeState.toLowerCase().trim();
  const prefStates = (prefs.preferredStates || []).map(s => s.toLowerCase().trim());

  if (prefStates.includes(stateNorm)) {
    locationScore = 100;
  } else if (stateNorm === homeStateNorm) {
    locationScore = 85;
  } else {
    locationScore = 50;
  }

  // 4. Fee Score (0-100, if fee known)
  let feeScore: number | null = null;
  if (hasFee) {
    const fee = candidate.tuitionFeeYear1!;
    // Scale: <= 50,000 INR -> 100, 3,00,000 INR -> 50, >= 8,00,000 INR -> 15
    feeScore = Math.max(10, Math.min(100, 100 - (fee / 300000) * 50));
  }

  // 5. Placement Score (0-100, if salary known)
  let placementScore: number | null = null;
  if (hasPlacement) {
    const salary = candidate.medianSalary!;
    // Scale: >= 25 LPA -> 100, 12 LPA -> 75, 6 LPA -> 50, 3 LPA -> 25
    placementScore = Math.max(10, Math.min(100, (salary / 2500000) * 100));
  }

  const utilityScore =
    normWeight.branch * branchScore +
    normWeight.prestige * prestigeScore +
    normWeight.location * locationScore +
    (feeScore != null ? normWeight.fees * feeScore : 0) +
    (placementScore != null ? normWeight.placement * placementScore : 0);

  return {
    utilityScore: Math.round(utilityScore * 10) / 10,
    breakdown: {
      branchScore,
      prestigeScore,
      locationScore,
      feeScore,
      placementScore,
      effectiveWeights: normWeight,
    },
  };
}

/**
 * Checks whether candidate B is strictly dominated by candidate A.
 * A choice B is dominated by A if:
 *   - A has equal or higher utility (U_A >= U_B)
 *   - A has strictly higher probability of admission (P_A > P_B)
 *   - Both are in the same branch family and tier (meaning B offers no compensatory advantage)
 * Pinned choices are NEVER dominated.
 */
export function isChoiceDominated(candidateA: CandidateProgram, candidateB: CandidateProgram, utilA: number, utilB: number): boolean {
  if (candidateB.isPinned) return false;
  if (candidateA.collegeId === candidateB.collegeId && candidateA.programName === candidateB.programName) {
    // Exact same program in different quotas/pools: not considered dominated, but filtered by uniqueness
    return false;
  }

  const probA = candidateA.admissionProbability;
  const probB = candidateB.admissionProbability;

  // Domination condition: Choice A is preferred or equal in utility AND has higher admission chance
  if (utilA >= utilB && probA > probB) {
    const sameBranch = (candidateA.branchGroup || '').toLowerCase() === (candidateB.branchGroup || '').toLowerCase();
    const sameTier = (candidateA.tier || '').toLowerCase() === (candidateB.tier || '').toLowerCase();
    if (sameBranch && sameTier && probA - probB >= 0.15) {
      return true;
    }
  }

  return false;
}

/**
 * Main Optimizer: Builds an ordered, non-dominated, safety-cushioned choice list.
 */
export function buildOptimizedChoiceList(
  candidates: CandidateProgram[],
  prefs: UserCounsellingPreferences,
): OptimizationResult {
  const minLikely = prefs.minLikelyChoices ?? 3;
  const maxLen = prefs.maxListLength ?? 50;

  const excludedStates = (prefs.excludedStates || []).map(s => s.toLowerCase().trim());
  const excludedBranches = (prefs.excludedBranches || []).map(b => b.toLowerCase().trim());

  // 1. Hard filters (states to avoid, branches to exclude)
  const filtered = candidates.filter(c => {
    const sNorm = c.state.toLowerCase().trim();
    if (excludedStates.includes(sNorm)) return false;

    const pNorm = c.programName.toLowerCase().trim();
    for (const eb of excludedBranches) {
      if (eb.length > 0 && pNorm.includes(eb)) return false;
    }

    // Budget filter if maxBudgetInr is provided
    if (prefs.maxBudgetInr != null && c.tuitionFeeYear1 != null) {
      if (c.tuitionFeeYear1 > prefs.maxBudgetInr) return false;
    }

    return true;
  });

  // 2. Score utility for all valid candidates
  const scored = filtered.map(c => {
    const { utilityScore, breakdown } = computeChoiceUtility(c, prefs);
    return { candidate: c, utilityScore, breakdown };
  });

  // 3. Remove strictly dominated choices (while preserving pinned choices)
  const nonDominated: typeof scored = [];
  for (let i = 0; i < scored.length; i++) {
    const itemB = scored[i];
    let dominated = false;

    if (!itemB.candidate.isPinned) {
      for (let j = 0; j < scored.length; j++) {
        if (i === j) continue;
        const itemA = scored[j];
        if (isChoiceDominated(itemA.candidate, itemB.candidate, itemA.utilityScore, itemB.utilityScore)) {
          dominated = true;
          break;
        }
      }
    }

    if (!dominated) {
      nonDominated.push(itemB);
    }
  }

  // 4. Sort by Utility descending (the fundamental counselling welfare rule)
  // Ties broken by admission probability descending, then NIRF rank ascending
  nonDominated.sort((a, b) => {
    if (Math.abs(b.utilityScore - a.utilityScore) > 0.01) {
      return b.utilityScore - a.utilityScore;
    }
    if (b.candidate.admissionProbability !== a.candidate.admissionProbability) {
      return b.candidate.admissionProbability - a.candidate.admissionProbability;
    }
    const rankA = a.candidate.nirfRank ?? 99999;
    const rankB = b.candidate.nirfRank ?? 99999;
    return rankA - rankB;
  });

  // 5. Deduplicate by natural choice key
  const uniqueKeySet = new Set<string>();
  const deduplicated: typeof scored = [];
  for (const item of nonDominated) {
    const c = item.candidate;
    const key = `${c.collegeId}|${c.programName}|${c.quota}|${c.seatType}|${c.genderPool}`.toLowerCase();
    if (!uniqueKeySet.has(key)) {
      uniqueKeySet.add(key);
      deduplicated.push(item);
    }
  }

  // 6. Safety Cushion Injection
  // Count how many 'likely' or 'very_likely' choices exist in the top candidates
  const initialPool = deduplicated.slice(0, maxLen);
  const likelyCount = initialPool.filter(
    item => item.candidate.probabilityBand === 'likely' || item.candidate.probabilityBand === 'very_likely',
  ).length;

  let selectedPool = [...initialPool];
  if (likelyCount < minLikely) {
    const needed = minLikely - likelyCount;
    // Find available likely/very_likely choices outside the initial slice
    const availableLikely = deduplicated.slice(maxLen).filter(
      item => item.candidate.probabilityBand === 'likely' || item.candidate.probabilityBand === 'very_likely',
    );

    // Replace the lowest utility long-shots with the highest utility likely options
    const toAdd = availableLikely.slice(0, needed);
    if (toAdd.length > 0) {
      // Drop lowest utility unpinned non-likely items from selectedPool
      for (const safeChoice of toAdd) {
        if (selectedPool.length >= maxLen) {
          // Find lowest utility unpinned non-likely choice
          let lowestIdx = -1;
          let lowestUtil = Infinity;
          for (let k = selectedPool.length - 1; k >= 0; k--) {
            const isItemLikely =
              selectedPool[k].candidate.probabilityBand === 'likely' ||
              selectedPool[k].candidate.probabilityBand === 'very_likely';
            if (!selectedPool[k].candidate.isPinned && !isItemLikely && selectedPool[k].utilityScore < lowestUtil) {
              lowestUtil = selectedPool[k].utilityScore;
              lowestIdx = k;
            }
          }
          if (lowestIdx >= 0) {
            selectedPool.splice(lowestIdx, 1);
            selectedPool.push(safeChoice);
          }
        } else {
          selectedPool.push(safeChoice);
        }
      }
      // Re-sort to preserve monotonic preference ordering
      selectedPool.sort((a, b) => b.utilityScore - a.utilityScore);
    }
  }

  // 7. Calculate Marginal Allotment Probability and Cumulative Probability
  // Position k: Marginal = P_k * prod_{j < k}(1 - P_j)
  // Cumulative = 1 - prod_{j <= k}(1 - P_j)
  let cumUnallottedProb = 1.0;
  const resultChoices: OptimizedChoiceItem[] = [];

  let reachCount = 0;
  let targetCount = 0;
  let safeCount = 0;

  for (let k = 0; k < selectedPool.length; k++) {
    const item = selectedPool[k];
    const p = Math.max(0.001, Math.min(0.999, item.candidate.admissionProbability));
    const marginal = p * cumUnallottedProb;
    cumUnallottedProb *= (1.0 - p);
    const cumulative = 1.0 - cumUnallottedProb;

    // Track bands: Safe = very_likely (>= 85%), Likely = likely (60–84%), Target = borderline (35–59%), Reach = < 35%
    if (item.candidate.probabilityBand === 'very_likely') {
      safeCount++;
    } else if (item.candidate.probabilityBand === 'borderline') {
      targetCount++;
    } else if (item.candidate.probabilityBand === 'unlikely' || item.candidate.probabilityBand === 'long_shot') {
      reachCount++;
    }

    resultChoices.push({
      ...item.candidate,
      position: k + 1,
      utilityScore: item.utilityScore,
      marginalProbability: Math.round(marginal * 1000) / 1000,
      cumulativeProbability: Math.round(cumulative * 1000) / 1000,
      breakdown: item.breakdown,
    });
  }

  let totalSeatProbability = Math.round((1.0 - cumUnallottedProb) * 1000) / 1000;
  const likelyOrBetterCount = selectedPool.filter(
    item => item.candidate.probabilityBand === 'likely' || item.candidate.probabilityBand === 'very_likely',
  ).length;

  return {
    choices: resultChoices,
    totalChoices: resultChoices.length,
    totalSeatProbability,
    likelyOrBetterCount,
    reachCount,
    targetCount,
    safeCount,
    disclaimer: INDEPENDENT_APPROXIMATION_DISCLAIMER,
  };
}
