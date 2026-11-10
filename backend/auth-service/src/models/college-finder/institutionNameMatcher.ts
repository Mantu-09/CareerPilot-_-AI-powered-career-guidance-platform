/**
 * College Finder — Shared Institution Name Matcher
 *
 * Implements intelligent, safety-guaranteed matching between external institution
 * records (NIRF rankings, JoSAA/CSAB cutoffs, AICTE approvals, etc.) and cf_colleges:
 *   • Canonical state restriction: never links across states.
 *   • Enhanced normalization:
 *       - Strips parenthetical administrative terms (deemed, inst code, autonomous, etc.)
 *       - Normalizes & / + to 'and', 'govt' to 'government'
 *       - Collapses spaced single-letter acronyms ('s r m' -> 'srm', 'i i t' -> 'iit')
 *       - Corrects common typos ('bilary' -> 'biliary', 'milla' -> 'millia')
 *       - Strips trailing city/district/state token ONLY when it matches the candidate's own location
 *       - Handles hyphenated location suffixes
 *   • Token-subset containment bonus (+0.12) ONLY when:
 *       (a) state matches
 *       (b) exactly one candidate in that state qualifies
 *       (c) name is not on generic-name stoplist
 *       (d) existing 0.03 margin rule over runner-up still holds
 *   • City/district match bonus (+0.05).
 *   • Plausible category preference bonus (+0.02).
 *   • Twin ambiguity guard: twin colleges in different districts without city/district never auto-link.
 *   • Auto-link threshold >= 0.88 with > 0.03 margin over runner-up.
 *   • Review queue ('candidate') for 0.60 - 0.88 or any ambiguity.
 *   • Unmatched below 0.60.
 */

import { Sequelize } from 'sequelize';
import { normalizeName } from './normalizeName';
import { normalizeStateName } from './constants';
import { selectRows } from './db-helpers';

export interface MatchInput {
  name: string;
  state: string;
  district?: string;
  city?: string;
  category?: string;
}

export interface CandidateRecord {
  id: string;
  aisheCode: string | null;
  name: string;
  nameNormalized: string;
  state: string;
  district: string;
  city: string | null;
  institutionCategory: string;
  baseScore: number;
  finalScore: number;
  bonusDetails?: {
    cityMatched?: boolean;
    categoryBonus?: boolean;
    tokenSubsetBonus?: boolean;
    exactMatch?: boolean;
  };
}

export interface MatchResult {
  status: 'linked' | 'candidate' | 'unmatched';
  reason?: string;
  collegeId?: string;
  score: number;
  college?: CandidateRecord;
  candidates: CandidateRecord[];
}

/**
 * Common Indian Higher Education abbreviation dictionary for synonym expansion.
 */
export const ACRONYM_MAP: Record<string, string> = {
  iit: 'indian institute of technology',
  nit: 'national institute of technology',
  iiit: 'indian institute of information technology',
  iim: 'indian institute of management',
  aiims: 'all india institute of medical sciences',
  iisc: 'indian institute of science',
  bits: 'birla institute of technology and science',
  lpu: 'lovely professional university',
  dtu: 'delhi technological university',
  nsut: 'netaji subhas university of technology',
  nitt: 'national institute of technology tiruchirappalli',
  trichy: 'tiruchirappalli',
  pau: 'punjab agricultural university',
  bhu: 'banaras hindu university',
  jnu: 'jawaharlal nehru university',
  jamia: 'jamia millia islamia',
  nlsiu: 'national law school of india university',
  nlu: 'national law university',
  nalsar: 'nalsar university of law',
  nujs: 'west bengal national university of juridical sciences',
  gnlu: 'gujarat national law university',
  pgimer: 'post graduate institute of medical education and research',
  jipmer: 'jawaharlal institute of post graduate medical education and research',
  sgpgims: 'sanjay gandhi postgraduate institute of medical sciences',
};

/**
 * Stoplist of generic institution names that must NEVER receive token-subset bonus.
 */
export const GENERIC_NAME_STOPLIST: readonly string[] = [
  'government college',
  'government medical college',
  'government polytechnic',
  'government engineering college',
  'government degree college',
  'government arts college',
  'government science college',
  'government first grade college',
  'government model college',
  'government womens college',
  'government college for women',
  'government college for men',
  'government polytechnic college',
  'government institute',
  'state polytechnic',
  'state engineering college',
  'district institute',
  'central university',
  'national institute',
  'city college',
];

/**
 * Strip parenthetical administrative terms from an institution name:
 * e.g. "(Deemed to be University)", "(Inst. Code - 515)", "(Autonomous)", "(Krishi Vigyan Kendra)"
 */
export function stripAdministrativeTerms(raw: string): string {
  return raw
    .replace(/\((?:deemed\s+to\s+be\s+university|deemed\s+university|deemed|inst(?:\.|\s)*code[^)]*|autonomous|krishi[^)]*)\)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Correct known common typos in institution names.
 */
export function fixKnownTypos(norm: string): string {
  return norm
    .replace(/\bgoverment\b/g, 'government')
    .replace(/\bmuncipal\b/g, 'municipal')
    .replace(/\bbilary\b/g, 'biliary')
    .replace(/\bmilla\b/g, 'millia')
    .replace(/\bvijaywada\b/g, 'vijayawada')
    .replace(/\bmahendergarh\b/g, 'mahendragarh')
    .replace(/\bbathhinda\b/g, 'bathinda');
}

/**
 * Normalizes common academic abbreviations (engg -> engineering, tech -> technology).
 */
export function expandCommonAbbreviations(norm: string): string {
  return norm
    .replace(/\bengg\b/g, 'engineering')
    .replace(/\btech\b/g, 'technology');
}

/**
 * Collapses sequences of spaced single letters into acronyms:
 * e.g. "s r m" -> "srm", "i i t" -> "iit"
 */
export function collapseSpacedInitials(norm: string): string {
  return norm.replace(/(?<=\b[a-z])\s+(?=[a-z]\b)/g, '');
}

/**
 * Enhanced institution name normalisation for matching.
 */
export function normalizeInstitutionName(raw: string): string {
  if (!raw) return '';

  // 1. Strip administrative parentheticals before character stripping
  let cleaned = stripAdministrativeTerms(raw);

  // 2. Handle hyphenated location suffixes, e.g. "Jamia Millia Islamia-New Delhi" -> "Jamia Millia Islamia New Delhi"
  cleaned = cleaned.replace(/-/g, ' ');

  // 3. Normalize abbreviations: govt -> government
  cleaned = cleaned.replace(/\bgovt\.?\b/gi, 'government');

  // 4. Standard normalizeName (diacritics, lowercase, & -> and, punct to space)
  let norm = normalizeName(cleaned);

  // 5. Fix known typos
  norm = fixKnownTypos(norm);

  // 5b. Expand common academic abbreviations
  norm = expandCommonAbbreviations(norm);

  // 6. Collapse spaced single letter initials (e.g. "s r m" -> "srm")
  norm = collapseSpacedInitials(norm);

  // 7. Re-expand govt if missed
  norm = norm.replace(/\bgovt\b/g, 'government');

  return norm.replace(/\s+/g, ' ').trim();
}

export function expandAcronyms(norm: string): string {
  let expanded = norm;
  for (const [acronym, full] of Object.entries(ACRONYM_MAP)) {
    const re = new RegExp(`\\b${acronym}\\b`, 'g');
    expanded = expanded.replace(re, full);
  }
  return expanded.replace(/\s+/g, ' ').trim();
}

/**
 * Strip trailing location token (city, district, or state) ONLY when it equals
 * the candidate's own known location.
 */
export function stripCandidateLocation(
  nameNorm: string,
  candidateLocations: string[],
): string {
  let result = nameNorm;
  for (const loc of candidateLocations) {
    if (!loc || loc.length < 3) continue;
    const locNorm = normalizeInstitutionName(loc);
    if (!locNorm) continue;

    // Check if name ends with " <locNorm>"
    const suffix = ` ${locNorm}`;
    if (result.endsWith(suffix) && result.length > suffix.length + 3) {
      result = result.slice(0, -suffix.length).trim();
    }
  }
  return result;
}

/**
 * Check if a normalized name matches or starts with any entry in the generic stoplist.
 */
export function isGenericInstitutionName(nameNorm: string): boolean {
  for (const generic of GENERIC_NAME_STOPLIST) {
    if (nameNorm === generic || nameNorm.startsWith(`${generic} `) || nameNorm.endsWith(` ${generic}`)) {
      return true;
    }
  }
  return false;
}

/**
 * Check if tokens of string A are a strict subset of tokens of string B.
 */
function isStrictTokenSubset(subsetStr: string, supersetStr: string): boolean {
  const setA = new Set(subsetStr.split(' ').filter(Boolean));
  const setB = new Set(supersetStr.split(' ').filter(Boolean));
  if (setA.size < 2 || setA.size >= setB.size) return false;
  for (const t of setA) {
    if (!setB.has(t)) return false;
  }
  return true;
}

/**
 * Core matching function shared across all institution enrichment pipelines.
 */
export async function matchInstitution(
  seq: Sequelize,
  input: MatchInput,
): Promise<MatchResult> {
  const rawState = input.state || '';
  const canonicalState = normalizeStateName(rawState);
  if (!canonicalState) {
    return {
      status: 'unmatched',
      reason: `Unrecognized or missing state "${rawState}"`,
      score: 0,
      candidates: [],
    };
  }

  const rawName = input.name || '';
  const norm1 = normalizeInstitutionName(rawName);
  if (!norm1) {
    return {
      status: 'unmatched',
      reason: 'Empty institution name',
      score: 0,
      candidates: [],
    };
  }

  const norm2 = expandAcronyms(norm1);
  const normCity = input.city ? normalizeInstitutionName(input.city) : '';
  const normDistrict = input.district ? normalizeInstitutionName(input.district) : '';
  const targetLoc = normDistrict || normCity;
  const inputCategory = (input.category || '').toLowerCase();

  // Query candidates restricted strictly to canonicalState
  const sql = `
    SELECT
      id,
      aishe_code AS "aisheCode",
      name,
      name_normalized AS "nameNormalized",
      state,
      district,
      city,
      institution_category AS "institutionCategory",
      similarity(name_normalized, :norm1) AS "sim1",
      similarity(name_normalized, :norm2) AS "sim2"
    FROM cf_colleges
    WHERE state = :canonicalState
      AND (
        name_normalized = :norm1
        OR name_normalized = :norm2
        OR similarity(name_normalized, :norm1) >= 0.45
        OR similarity(name_normalized, :norm2) >= 0.45
      )
    ORDER BY GREATEST(similarity(name_normalized, :norm1), similarity(name_normalized, :norm2)) DESC
    LIMIT 15;
  `;

  interface DbRow {
    id: string;
    aisheCode: string | null;
    name: string;
    nameNormalized: string;
    state: string;
    district: string;
    city: string | null;
    institutionCategory: string;
    sim1: string | number;
    sim2: string | number;
  }

  const rows = await selectRows<DbRow>(seq, sql, {
    canonicalState,
    norm1,
    norm2,
  });

  if (!rows || rows.length === 0) {
    return {
      status: 'unmatched',
      reason: 'No candidates found in same state above similarity threshold',
      score: 0,
      candidates: [],
    };
  }

  // Determine token-subset containment eligibility:
  // (a) state matches (guaranteed by query)
  // (b) exactly one candidate in state qualifies
  // (c) neither query nor candidate is on GENERIC_NAME_STOPLIST
  const isQueryGeneric = isGenericInstitutionName(norm1);

  let qualifyingSubsetCandidateId: string | null = null;
  let subsetCandidateCount = 0;

  if (!isQueryGeneric) {
    for (const r of rows) {
      const candNorm = normalizeInstitutionName(r.nameNormalized || r.name);
      if (isGenericInstitutionName(candNorm)) continue;

      const candLocs = [r.city || '', r.district || '', r.state || ''];
      const candClean = stripCandidateLocation(candNorm, candLocs);
      const queryClean = stripCandidateLocation(norm1, candLocs);

      const isSubset =
        isStrictTokenSubset(norm1, candNorm) ||
        isStrictTokenSubset(candNorm, norm1) ||
        isStrictTokenSubset(queryClean, candClean) ||
        isStrictTokenSubset(candClean, queryClean);

      if (isSubset) {
        subsetCandidateCount++;
        qualifyingSubsetCandidateId = r.id;
      }
    }
  }

  const exactlyOneSubsetQualifies = subsetCandidateCount === 1;

  // Score each candidate
  const scoredCandidates: CandidateRecord[] = rows.map((r) => {
    const s1 = typeof r.sim1 === 'string' ? parseFloat(r.sim1) : r.sim1;
    const s2 = typeof r.sim2 === 'string' ? parseFloat(r.sim2) : r.sim2;
    let baseScore = Math.max(s1 || 0, s2 || 0);

    const candNorm = normalizeInstitutionName(r.nameNormalized || r.name);
    const candNormExpanded = expandAcronyms(candNorm);
    const candLocs = [r.city || '', r.district || '', r.state || ''];

    // Check location-stripped equality:
    // Strip trailing city/district/state token ONLY when it equals candidate's own location
    const candStripped = stripCandidateLocation(candNorm, candLocs);
    const candStrippedExpanded = expandAcronyms(candStripped);
    const queryStripped = stripCandidateLocation(norm1, candLocs);
    const queryStrippedExpanded = expandAcronyms(queryStripped);

    let isExactMatch = false;
    if (
      candNorm === norm1 ||
      candNorm === norm2 ||
      candNormExpanded === norm1 ||
      candNormExpanded === norm2 ||
      candStripped === norm1 ||
      candStripped === norm2 ||
      candStrippedExpanded === norm1 ||
      candStrippedExpanded === norm2 ||
      queryStripped === candNorm ||
      queryStripped === candStripped ||
      queryStrippedExpanded === candNormExpanded ||
      queryStrippedExpanded === candStrippedExpanded
    ) {
      baseScore = 1.0;
      isExactMatch = true;
    }

    let finalScore = baseScore;
    const bonusDetails: CandidateRecord['bonusDetails'] = {
      exactMatch: isExactMatch,
    };

    // 1. City / District match bonus (+0.05)
    if (targetLoc) {
      const candCityNorm = r.city ? normalizeInstitutionName(r.city) : '';
      const candDistNorm = r.district ? normalizeInstitutionName(r.district) : '';
      if (
        (candCityNorm && (candCityNorm.includes(targetLoc) || targetLoc.includes(candCityNorm))) ||
        (candDistNorm && (candDistNorm.includes(targetLoc) || targetLoc.includes(candDistNorm)))
      ) {
        finalScore += 0.05;
        bonusDetails.cityMatched = true;
      }
    }

    // 2. Plausible institution_category preference bonus (+0.02)
    const candCat = r.institutionCategory;
    if (
      ['engineering', 'university', 'overall', 'management', 'medical', 'research', 'law', 'architecture', 'pharmacy', 'dental', 'agriculture'].includes(inputCategory)
    ) {
      if (candCat === 'university' || candCat === 'standalone') {
        finalScore += 0.02;
        bonusDetails.categoryBonus = true;
      }
    } else if (inputCategory === 'college') {
      if (candCat === 'college') {
        finalScore += 0.02;
        bonusDetails.categoryBonus = true;
      }
    }

    // 3. Token-subset containment bonus (+0.12)
    // Applied ONLY when conditions (a), (b), (c) met
    if (
      exactlyOneSubsetQualifies &&
      r.id === qualifyingSubsetCandidateId &&
      !isExactMatch &&
      baseScore >= 0.70
    ) {
      finalScore += 0.12;
      bonusDetails.tokenSubsetBonus = true;
    }

    return {
      id: r.id,
      aisheCode: r.aisheCode,
      name: r.name,
      nameNormalized: r.nameNormalized,
      state: r.state,
      district: r.district,
      city: r.city,
      institutionCategory: r.institutionCategory,
      baseScore: Math.round(baseScore * 10000) / 10000,
      finalScore: Math.round(finalScore * 10000) / 10000,
      bonusDetails,
    };
  });

  // Sort by finalScore descending
  scoredCandidates.sort((a, b) => b.finalScore - a.finalScore);

  const top1 = scoredCandidates[0];
  const top2 = scoredCandidates[1];
  const top3 = scoredCandidates.slice(0, 3).map((c) => ({
    ...c,
    finalScore: Math.min(1.0, c.finalScore),
  }));

  // Unmatched if below 0.60
  if (top1.finalScore < 0.60) {
    return {
      status: 'unmatched',
      reason: `Top similarity ${Math.min(1.0, top1.finalScore)} is below minimum threshold 0.60`,
      score: Math.min(1.0, top1.finalScore),
      candidates: top3,
    };
  }

  // Check Twin / District Ambiguity:
  // If top1 and top2 have identical or near identical names (base >= 0.95 or same norm) in different districts
  const isTwinAmbiguity =
    top2 &&
    (top1.nameNormalized === top2.nameNormalized || Math.abs(top1.baseScore - top2.baseScore) < 0.02) &&
    top1.district !== top2.district;

  if (isTwinAmbiguity && !targetLoc) {
    return {
      status: 'candidate',
      reason: 'Twin institution ambiguity across districts without district/city disambiguation',
      collegeId: top1.id,
      score: Math.min(1.0, top1.finalScore),
      college: { ...top1, finalScore: Math.min(1.0, top1.finalScore) },
      candidates: top3,
    };
  }

  // Auto-link requirement:
  // top1 >= 0.88 (or exact match), AND margin over runner-up > 0.03
  const isHighConfidence = top1.finalScore >= 0.88 || top1.baseScore === 1.0;
  const margin = top2 ? top1.finalScore - top2.finalScore : 1.0;

  if (isHighConfidence) {
    // Condition (d): Runner-up margin rule
    if (top2 && margin <= 0.03) {
      return {
        status: 'candidate',
        reason: `Runner-up score ${Math.min(1.0, top2.finalScore)} is within 0.03 of top score ${Math.min(1.0, top1.finalScore)} (margin: ${margin.toFixed(4)})`,
        collegeId: top1.id,
        score: Math.min(1.0, top1.finalScore),
        college: { ...top1, finalScore: Math.min(1.0, top1.finalScore) },
        candidates: top3,
      };
    }

    // Generic name guard: Generic institution names without location disambiguation must NEVER auto-link
    if (isGenericInstitutionName(norm1) && !targetLoc) {
      return {
        status: 'candidate',
        reason: `Generic institution name "${rawName}" without city/district disambiguation must be reviewed`,
        collegeId: top1.id,
        score: Math.min(1.0, top1.finalScore),
        college: { ...top1, finalScore: Math.min(1.0, top1.finalScore) },
        candidates: top3,
      };
    }

    return {
      status: 'linked',
      collegeId: top1.id,
      score: Math.min(1.0, top1.finalScore),
      college: { ...top1, finalScore: Math.min(1.0, top1.finalScore) },
      candidates: top3,
    };
  }

  // Score between 0.60 and 0.88 -> review
  return {
    status: 'candidate',
    reason: `Score ${Math.min(1.0, top1.finalScore)} is between 0.60 and auto-link bar 0.88`,
    collegeId: top1.id,
    score: Math.min(1.0, top1.finalScore),
    college: { ...top1, finalScore: Math.min(1.0, top1.finalScore) },
    candidates: top3,
  };
}
