/**
/**
 * College Finder — JoSAA Academic Programme Parser & Taxonomy Normalizer
 * Phase 2 Task 3: Decomposes JoSAA programme strings into degree, duration, branch,
 * dual-degree flag, and maps to cf_program_taxonomy without guessing.
 */

import { Sequelize } from 'sequelize';
import { selectRows } from '../../models/college-finder/db-helpers';

export interface ParsedJosaaProgram {
  raw: string;
  branch: string;
  degree: string;
  durationYears: number;
  isDualDegree: boolean;
  degreeLevel: 'UG' | 'PG' | 'PG_integrated';
}

export interface ProgramTaxonomyMatch {
  taxonomyId: string | null;
  canonicalBranch: string | null;
  discipline: string | null;
  level: string | null;
  confidence: number;
  isMatched: boolean;
}

/**
 * Parses raw JoSAA program name string into components.
 * Example strings:
 *   "Computer Science and Engineering (4 Years, Bachelor of Technology)"
 *   "Electrical Engineering with M.Tech. in Information and Communication Technology (5 Years, Bachelor and Master of Technology (Dual Degree))"
 *   "Architecture (5 Years, Bachelor of Architecture)"
 *   "Applied Geology (5 Years, Integrated Master of Science)"
 *   "Civil and Infrastructure Engineering (4 Years, Bachelor of Technology)"
 */
export function parseJosaaProgramString(raw: string): ParsedJosaaProgram {
  const trimmed = (raw || '').trim();

  // Pattern: Branch Name (X Years, Degree Name)
  const match = trimmed.match(/^(.*?)\s*\(\s*(\d+)\s*Years?\s*,\s*(.*?)\s*\)$/i);

  if (match) {
    const branch = match[1].trim();
    const durationYears = parseInt(match[2], 10);
    const degreeRaw = match[3].trim();

    const isDual =
      (/dual\s*degree|bachelor\s*and\s*master|integrated/i.test(degreeRaw) ||
        /dual\s*degree|integrated/i.test(branch)) &&
      !/bachelor of architecture|b\.?\s*arch/i.test(degreeRaw);

    let degree = 'B.Tech';
    let degreeLevel: 'UG' | 'PG' | 'PG_integrated' = 'UG';

    if (/bachelor of architecture|b\.?\s*arch/i.test(degreeRaw)) {
      degree = 'B.Arch';
      degreeLevel = 'UG';
    } else if (/bachelor of science|b\.?\s*s\.?|b\.?\s*sc/i.test(degreeRaw)) {
      degree = 'B.S.';
      degreeLevel = 'UG';
    } else if (/integrated master of science|integrated m\.?\s*sc/i.test(degreeRaw)) {
      degree = 'Integrated M.Sc.';
      degreeLevel = 'PG_integrated';
    } else if (/integrated master of technology|integrated m\.?\s*tech/i.test(degreeRaw)) {
      degree = 'Integrated M.Tech';
      degreeLevel = 'PG_integrated';
    } else if (/bachelor and master|dual degree/i.test(degreeRaw)) {
      degree = 'B.Tech + M.Tech';
      degreeLevel = 'PG_integrated';
    } else if (/bachelor of technology|b\.?\s*tech/i.test(degreeRaw)) {
      degree = 'B.Tech';
      degreeLevel = 'UG';
    } else if (/bachelor of planning|b\.?\s*plan/i.test(degreeRaw)) {
      degree = 'B.Plan';
      degreeLevel = 'UG';
    } else {
      degree = degreeRaw;
      degreeLevel = isDual ? 'PG_integrated' : 'UG';
    }

    return {
      raw: trimmed,
      branch,
      degree,
      durationYears,
      isDualDegree: isDual,
      degreeLevel,
    };
  }

  // Fallback for strings without parentheses
  const isDual = /dual|integrated/i.test(trimmed);
  return {
    raw: trimmed,
    branch: trimmed,
    degree: 'B.Tech',
    durationYears: isDual ? 5 : 4,
    isDualDegree: isDual,
    degreeLevel: isDual ? 'PG_integrated' : 'UG',
  };
}

/**
 * Cache for taxonomy lookups during batch processing
 */
const taxonomyCache = new Map<string, ProgramTaxonomyMatch>();

/**
 * Maps a parsed program branch to cf_program_taxonomy.
 * If unmatched, returns isMatched: false and does NOT invent taxonomy.
 */
export async function matchProgramToTaxonomy(
  branch: string,
  seq: Sequelize,
): Promise<ProgramTaxonomyMatch> {
  const normalizedBranch = branch.trim().toLowerCase();

  if (taxonomyCache.has(normalizedBranch)) {
    return taxonomyCache.get(normalizedBranch)!;
  }

  // 1. Direct exact canonical match (case-insensitive)
  const canonicalRows = await selectRows<{
    id: string;
    branch_canonical: string;
    discipline: string;
    level: string;
  }>(
    seq,
    `SELECT id, branch_canonical, discipline, level
     FROM cf_program_taxonomy
     WHERE LOWER(TRIM(branch_canonical)) = :branch
     LIMIT 1;`,
    { branch: normalizedBranch },
  );

  if (canonicalRows.length > 0) {
    const res: ProgramTaxonomyMatch = {
      taxonomyId: canonicalRows[0].id,
      canonicalBranch: canonicalRows[0].branch_canonical,
      discipline: canonicalRows[0].discipline,
      level: canonicalRows[0].level,
      confidence: 1.0,
      isMatched: true,
    };
    taxonomyCache.set(normalizedBranch, res);
    return res;
  }

  // 2. Alias match using PostgreSQL array ANY or GIN
  const aliasRows = await selectRows<{
    id: string;
    branch_canonical: string;
    discipline: string;
    level: string;
  }>(
    seq,
    `SELECT id, branch_canonical, discipline, level
     FROM cf_program_taxonomy
     WHERE :branch = ANY(SELECT LOWER(a) FROM unnest(aliases) a)
     LIMIT 1;`,
    { branch: normalizedBranch },
  );

  if (aliasRows.length > 0) {
    const res: ProgramTaxonomyMatch = {
      taxonomyId: aliasRows[0].id,
      canonicalBranch: aliasRows[0].branch_canonical,
      discipline: aliasRows[0].discipline,
      level: aliasRows[0].level,
      confidence: 0.95,
      isMatched: true,
    };
    taxonomyCache.set(normalizedBranch, res);
    return res;
  }

  // 3. Substring / Prefix match for common engineering specializations
  // e.g. "Computer Science and Engineering (with Specialization in ...)" -> "Computer Science and Engineering"
  const cleanBase = normalizedBranch
    .replace(/\s*\(.*?\)/g, '')
    .replace(/\s*with\s+specialization\s+in.*/i, '')
    .trim();

  if (cleanBase && cleanBase !== normalizedBranch) {
    const subMatch = await matchProgramToTaxonomy(cleanBase, seq);
    if (subMatch.isMatched) {
      const res: ProgramTaxonomyMatch = {
        ...subMatch,
        confidence: 0.90,
      };
      taxonomyCache.set(normalizedBranch, res);
      return res;
    }
  }

  // No match found -> never guess
  const unmatched: ProgramTaxonomyMatch = {
    taxonomyId: null,
    canonicalBranch: null,
    discipline: null,
    level: null,
    confidence: 0.0,
    isMatched: false,
  };
  taxonomyCache.set(normalizedBranch, unmatched);
  return unmatched;
}

export function clearTaxonomyCache(): void {
  taxonomyCache.clear();
}
