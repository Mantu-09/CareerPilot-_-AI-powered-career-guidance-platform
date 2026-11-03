/**
 * College Finder — Shared Matcher (Override O-8)
 *
 * Implements intelligent, safety-guaranteed matching between incoming external records
 * (NIRF rankings, AICTE approvals, etc.) and existing cf_colleges rows.
 *
 * Rules:
 *   • Exact normalized name + same canonical state -> auto-link (1.0).
 *   • pg_trgm similarity >= 0.88 AND same state (and same district/city when known) -> auto-link.
 *   • Never link across different states.
 *   • District / City match bonus (+0.05).
 *   • Plausible category preference bonus (+0.02).
 *   • Twin ambiguity guard: twin colleges in different districts without district/city -> candidates.
 *   • Tie handling: if top candidate has runner-up within 0.02 similarity -> candidates.
 *   • 0.60 to 0.88 -> do NOT link; insert into cf_match_candidates with top suggestions.
 *   • Below 0.60 -> unmatched in report only.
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

export function expandAcronyms(norm: string): string {
  let expanded = norm;
  for (const [acronym, full] of Object.entries(ACRONYM_MAP)) {
    const re = new RegExp(`\\b${acronym}\\b`, 'g');
    expanded = expanded.replace(re, full);
  }
  return expanded.replace(/\s+/g, ' ').trim();
}

/**
 * Shared institution matching function.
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

  const norm1 = normalizeName(input.name || '');
  if (!norm1) {
    return {
      status: 'unmatched',
      reason: 'Empty institution name',
      score: 0,
      candidates: [],
    };
  }

  const norm2 = expandAcronyms(norm1);
  const normCity = input.city ? normalizeName(input.city) : '';
  const normDistrict = input.district ? normalizeName(input.district) : '';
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
    LIMIT 10;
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

  // Score each candidate
  const scoredCandidates: CandidateRecord[] = rows.map((r) => {
    const s1 = typeof r.sim1 === 'string' ? parseFloat(r.sim1) : r.sim1;
    const s2 = typeof r.sim2 === 'string' ? parseFloat(r.sim2) : r.sim2;
    let baseScore = Math.max(s1 || 0, s2 || 0);

    // Exact normalized name match guarantees 1.0 base
    if (r.nameNormalized === norm1 || r.nameNormalized === norm2) {
      baseScore = 1.0;
    }

    let finalScore = baseScore;

    // 1. City / District match bonus (+0.05)
    if (targetLoc) {
      const candCityNorm = r.city ? normalizeName(r.city) : '';
      const candDistNorm = r.district ? normalizeName(r.district) : '';
      if (
        (candCityNorm && (candCityNorm.includes(targetLoc) || targetLoc.includes(candCityNorm))) ||
        (candDistNorm && (candDistNorm.includes(targetLoc) || targetLoc.includes(candDistNorm)))
      ) {
        finalScore += 0.05;
      }
    }

    // 2. Plausible institution_category preference bonus (+0.02)
    const candCat = r.institutionCategory;
    if (
      ['engineering', 'university', 'overall', 'management', 'medical', 'research', 'law', 'architecture', 'pharmacy', 'dental', 'agriculture'].includes(inputCategory)
    ) {
      if (candCat === 'university' || candCat === 'standalone') {
        finalScore += 0.02;
      }
    } else if (inputCategory === 'college') {
      if (candCat === 'college') {
        finalScore += 0.02;
      }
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
    };
  });

  // Sort by finalScore descending
  scoredCandidates.sort((a, b) => b.finalScore - a.finalScore);

  const top1 = scoredCandidates[0];
  const top2 = scoredCandidates[1];
  const top3 = scoredCandidates.slice(0, 3).map(c => ({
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
  // top1 >= 0.88 (or exact match), AND no other candidate within 0.02 (tie rule)
  const isHighConfidence = top1.finalScore >= 0.88 || top1.baseScore === 1.0;
  const margin = top2 ? top1.finalScore - top2.finalScore : 1.0;

  if (isHighConfidence) {
    if (top2 && margin <= 0.02) {
      return {
        status: 'candidate',
        reason: `Runner-up score ${Math.min(1.0, top2.finalScore)} is within 0.02 of top score ${Math.min(1.0, top1.finalScore)} (margin: ${margin.toFixed(4)})`,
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

/**
 * Backward compatibility alias for NIRF importer.
 */
export const matchNirfInstitution = matchInstitution;
