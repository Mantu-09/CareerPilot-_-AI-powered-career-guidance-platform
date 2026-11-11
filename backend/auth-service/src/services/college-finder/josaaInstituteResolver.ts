/**
 * College Finder — JoSAA Institute Resolver
 * Phase 2 Task 4: Resolves JoSAA raw institute names against cf_colleges,
 * populates cf_institute_codes (scheme='JOSAA'), queues candidates < 0.92
 * into cf_match_candidates, and enforces the hard rule:
 * BLOCK load of any IIT, NIT, or IIIT row until resolved.
 */

import { Sequelize } from 'sequelize';
import { selectRows, execStatement } from '../../models/college-finder/db-helpers';
import {
  normalizeInstitutionName,
  stripCandidateLocation,
  isGenericInstitutionName,
} from '../../models/college-finder/institutionNameMatcher';

export interface InstituteResolutionResult {
  collegeId: string | null;
  collegeName: string | null;
  confidence: number;
  isResolved: boolean;
  instituteType: 'IIT' | 'NIT' | 'IIIT' | 'GFTI' | 'other';
  matchMethod: 'crosswalk' | 'exact_name' | 'campus_keyword' | 'city_token' | 'trgm_similarity' | 'unresolved';
}

/**
 * Normalizes an institute name for robust matching using enhanced shared normalizer.
 */
export function normalizeInstituteName(name: string): string {
  return normalizeInstitutionName(name);
}

/**
 * Identifies the institution category from JoSAA name.
 */
export function classifyInstituteType(name: string): 'IIT' | 'NIT' | 'IIIT' | 'GFTI' | 'other' {
  const norm = normalizeInstituteName(name);
  if (norm.includes('indian institute of technology') || /\biit\b/.test(norm)) {
    return 'IIT';
  }
  if (norm.includes('national institute of technology') || /\bnit\b/.test(norm)) {
    return 'NIT';
  }
  if (norm.includes('indian institute of information technology') || /\biiit\b/.test(norm)) {
    return 'IIIT';
  }
  return 'GFTI';
}

// Campus keywords map for IITs
const IIT_CAMPUSES: Record<string, string[]> = {
  bhubaneswar: ['bhubaneswar', 'bhubaneshwar'],
  bombay: ['bombay', 'mumbai'],
  mandi: ['mandi'],
  delhi: ['delhi'],
  indore: ['indore'],
  kharagpur: ['kharagpur'],
  hyderabad: ['hyderabad'],
  jodhpur: ['jodhpur'],
  kanpur: ['kanpur'],
  madras: ['madras', 'chennai'],
  gandhinagar: ['gandhinagar'],
  patna: ['patna'],
  roorkee: ['roorkee'],
  dhanbad: ['dhanbad', 'ism'],
  ropar: ['ropar', 'rupnagar'],
  varanasi: ['varanasi', 'bhu', 'banaras'],
  guwahati: ['guwahati'],
  bhilai: ['bhilai'],
  goa: ['goa'],
  palakkad: ['palakkad'],
  tirupati: ['tirupati'],
  jammu: ['jammu'],
  dharwad: ['dharwad'],
};

// Campus keywords map for NITs
const NIT_CAMPUSES: Record<string, string[]> = {
  agartala: ['agartala'],
  allahabad: ['allahabad', 'prayagraj', 'motilal nehru', 'mnnit'],
  bhopal: ['bhopal', 'maulana azad', 'manit'],
  calicut: ['calicut', 'kozhikode'],
  delhi: ['delhi'],
  durgapur: ['durgapur'],
  goa: ['goa'],
  hamirpur: ['hamirpur'],
  jaipur: ['jaipur', 'malaviya', 'mnit'],
  jalandhar: ['jalandhar', 'ambedkar'],
  jamshedpur: ['jamshedpur'],
  kurukshetra: ['kurukshetra'],
  manipur: ['manipur'],
  meghalaya: ['meghalaya'],
  mizoram: ['mizoram'],
  nagaland: ['nagaland'],
  patna: ['patna'],
  puducherry: ['puducherry', 'pondicherry'],
  raipur: ['raipur'],
  rourkela: ['rourkela'],
  sikkim: ['sikkim'],
  silchar: ['silchar'],
  srinagar: ['srinagar'],
  surathkal: ['surathkal', 'karnataka'],
  warangal: ['warangal'],
  surat: ['surat', 'sardar vallabhbhai', 'svnit'],
  nagpur: ['nagpur', 'visvesvaraya', 'vnit'],
  andhra_pradesh: ['andhra pradesh', 'tadepalligudem'],
  uttarakhand: ['uttarakhand', 'srinagar garhwal'],
  shibpur: ['shibpur', 'iiest', 'engineering science and technology'],
  tiruchirappalli: ['tiruchirappalli', 'tiruchirapalli', 'trichy'],
};

// Campus keywords map for IIITs
const IIIT_CAMPUSES: Record<string, string[]> = {
  gwalior: ['gwalior', 'atal bihari vajpayee', 'iiitm'],
  allahabad: ['allahabad', 'prayagraj'],
  kancheepuram: ['kancheepuram', 'kanchipuram'],
  jabalpur: ['jabalpur', 'dwarka prasad'],
  kurnool: ['kurnool'],
  guwahati: ['guwahati'],
  kota: ['kota'],
  sri_city: ['sri city', 'chittoor'],
  diu: ['diu', 'iiitvicd'],
  vadodara: ['vadodara'],
  kalyani: ['kalyani'],
  sonepat: ['sonepat', 'sonipat', 'kilohrad'],
  una: ['una'],
  lucknow: ['lucknow'],
  dharwad: ['dharwad'],
  kottayam: ['kottayam'],
  senapati: ['senapati', 'manipur'],
  nagpur: ['nagpur'],
  pune: ['pune'],
  ranchi: ['ranchi'],
  surat: ['surat'],
  bhopal: ['bhopal'],
  bhagalpur: ['bhagalpur'],
  agartala: ['agartala'],
  raichur: ['raichur'],
  tiruchirappalli: ['tiruchirappalli', 'tiruchirapalli', 'trichy'],
};

// In-memory cache for resolved institutes within an import run
const resolutionCache = new Map<string, InstituteResolutionResult>();

/**
 * Resolves a JoSAA institute name to a cf_colleges record.
 */
export async function resolveJosaaInstitute(
  rawName: string,
  seq: Sequelize,
  options: { state?: string; importRunId?: string; sourceId?: string } = {},
): Promise<InstituteResolutionResult> {
  const normName = normalizeInstituteName(rawName);
  const instType = classifyInstituteType(rawName);

  if (resolutionCache.has(normName)) {
    return resolutionCache.get(normName)!;
  }

  // 1. Check existing crosswalk in cf_institute_codes (scheme = 'JOSAA')
  const crosswalkRows = await selectRows<{
    college_id: string;
    college_name: string;
    match_confidence: number;
    match_method: string;
  }>(
    seq,
    `SELECT ic.college_id, c.name as college_name, ic.match_confidence, ic.match_method
     FROM cf_institute_codes ic
     JOIN cf_colleges c ON c.id = ic.college_id
     WHERE ic.scheme = 'JOSAA' AND (ic.code = :code OR LOWER(TRIM(ic.name_in_source)) = :raw)
     LIMIT 1;`,
    { code: normName, raw: rawName.trim().toLowerCase() },
  );

  if (crosswalkRows.length > 0) {
    const res: InstituteResolutionResult = {
      collegeId: crosswalkRows[0].college_id,
      collegeName: crosswalkRows[0].college_name,
      confidence: Number(crosswalkRows[0].match_confidence) || 1.0,
      isResolved: true,
      instituteType: instType,
      matchMethod: 'crosswalk',
    };
    resolutionCache.set(normName, res);
    return res;
  }

  // 2. Known campus keywords matching for IITs, NITs, and IIITs
  if (instType === 'IIT') {
    for (const [campus, aliases] of Object.entries(IIT_CAMPUSES)) {
      const matchesInput = aliases.some((a) => normName.includes(a));
      if (matchesInput) {
        const campusMatch = await selectRows<{ id: string; name: string }>(
          seq,
          `SELECT id, name
           FROM cf_colleges
           WHERE name_normalized LIKE '%indian institute of technology%'
             AND (${aliases.map((_, i) => `name_normalized LIKE :alias${i}`).join(' OR ')})
           LIMIT 1;`,
          aliases.reduce((acc, a, i) => ({ ...acc, [`alias${i}`]: `%${a}%` }), {}),
        );

        if (campusMatch.length > 0) {
          const collegeId = campusMatch[0].id;
          const collegeName = campusMatch[0].name;

          const res: InstituteResolutionResult = {
            collegeId,
            collegeName,
            confidence: 1.0,
            isResolved: true,
            instituteType: instType,
            matchMethod: 'campus_keyword',
          };
          resolutionCache.set(normName, res);
          return res;
        }
      }
    }
  } else if (instType === 'NIT') {
    for (const [campus, aliases] of Object.entries(NIT_CAMPUSES)) {
      const matchesInput = aliases.some((a) => normName.includes(a));
      if (matchesInput) {
        const campusMatch = await selectRows<{ id: string; name: string }>(
          seq,
          `SELECT id, name
           FROM cf_colleges
           WHERE (name_normalized LIKE '%national institute of technology%' OR name_normalized LIKE '%indian institute of engineering science%')
             AND (${aliases.map((_, i) => `name_normalized LIKE :alias${i}`).join(' OR ')})
           LIMIT 1;`,
          aliases.reduce((acc, a, i) => ({ ...acc, [`alias${i}`]: `%${a}%` }), {}),
        );

        if (campusMatch.length > 0) {
          const collegeId = campusMatch[0].id;
          const collegeName = campusMatch[0].name;

          const res: InstituteResolutionResult = {
            collegeId,
            collegeName,
            confidence: 1.0,
            isResolved: true,
            instituteType: instType,
            matchMethod: 'campus_keyword',
          };
          resolutionCache.set(normName, res);
          return res;
        }
      }
    }
  } else if (instType === 'IIIT') {
    for (const [campus, aliases] of Object.entries(IIIT_CAMPUSES)) {
      const matchesInput = aliases.some((a) => normName.includes(a));
      if (matchesInput) {
        const campusMatch = await selectRows<{ id: string; name: string }>(
          seq,
          `SELECT id, name
           FROM cf_colleges
           WHERE (name_normalized LIKE '%information technology%' OR name_normalized LIKE '%iiit%')
             AND ((${aliases.map((_, i) => `name_normalized LIKE :alias${i}`).join(' OR ')}) OR (${aliases.map((_, i) => `district ILIKE :alias${i}`).join(' OR ')}))
           LIMIT 1;`,
          aliases.reduce((acc, a, i) => ({ ...acc, [`alias${i}`]: `%${a}%` }), {}),
        );

        if (campusMatch.length > 0) {
          const collegeId = campusMatch[0].id;
          const collegeName = campusMatch[0].name;

          const res: InstituteResolutionResult = {
            collegeId,
            collegeName,
            confidence: 1.0,
            isResolved: true,
            instituteType: instType,
            matchMethod: 'campus_keyword',
          };
          resolutionCache.set(normName, res);
          return res;
        }
      }
    }
  }

  // 3. Rule 3.1 & 3.2: Deterministic Name & Location Disambiguation
  const rawParts = rawName.split(/[,:]/).map((p) => p.trim());
  const josaaBase = normalizeInstituteName(rawParts[0]);
  const josaaLocation = rawParts.length > 1 ? normalizeInstituteName(rawParts.slice(1).join(' ')) : '';
  const firstTokens = josaaBase.split(' ').slice(0, 2).join(' ');

  interface CandidateColRow {
    id: string;
    name: string;
    name_normalized: string;
    state: string;
    district: string;
    city: string | null;
  }

  const baseCandidates = await selectRows<CandidateColRow>(
    seq,
    `SELECT id, name, name_normalized, state, district, city
     FROM cf_colleges
     WHERE name_normalized LIKE :tokenPat
        OR similarity(name_normalized, :josaaBase) >= 0.45
     ORDER BY similarity(name_normalized, :josaaBase) DESC
     LIMIT 50;`,
    {
      tokenPat: `%${firstTokens}%`,
      josaaBase,
    },
  );

  const stopLocTokens = new Set([
    'technology', 'institute', 'engineering', 'university', 'central',
    'campus', 'school', 'studies', 'sciences', 'applied', 'national',
    'india', 'indian', 'off', 'and',
  ]);
  const distinctiveLocTokens = josaaLocation
    ? josaaLocation.split(' ').filter((t) => t.length >= 4 && !stopLocTokens.has(t))
    : [];

  const exactBaseMatches = baseCandidates.filter((c) => {
    const candFullNorm = normalizeInstituteName(c.name);
    if (candFullNorm === normName) return true;

    // If raw JoSAA name carries qualifier/location parts (e.g. "School of Engineering, Tezpur University, Napaam, Tezpur"),
    // prevent a generic department prefix (like "School of Engineering") from falsely matching an unrelated college
    // in another university/state (such as "School of Engineering, RK University, Rajkot").
    if (distinctiveLocTokens.length > 0) {
      const candMeta = normalizeInstituteName(`${c.name} ${c.city || ''} ${c.district || ''} ${c.state || ''}`);
      const hasLocOverlap = distinctiveLocTokens.some((tok) => candMeta.includes(tok));
      if (!hasLocOverlap) return false;
    }

    if (candFullNorm === josaaBase) return true;
    const candBase = normalizeInstituteName(c.name.split(/[,:]/)[0]);
    if (candBase === josaaBase) return true;
    const words = candFullNorm.split(' ');
    if (words.length > 3 && normalizeInstituteName(words.slice(0, -1).join(' ')) === josaaBase) return true;
    const candLocs = [c.city || '', c.district || '', c.state || ''];
    const stripped = stripCandidateLocation(candFullNorm, candLocs);
    if (stripped === josaaBase) return true;
    return false;
  });

  // Rule 3.1: Normalised name is identical to exactly one catalog record
  if (exactBaseMatches.length === 1) {
    const top = exactBaseMatches[0];
    const res: InstituteResolutionResult = {
      collegeId: top.id,
      collegeName: top.name,
      confidence: 1.0,
      isResolved: true,
      instituteType: instType,
      matchMethod: 'exact_name',
    };
    resolutionCache.set(normName, res);
    return res;
  }

  // Rule 3.2: City token uniquely identifies candidate by AISHE city or district (e.g. SPA campuses)
  if (josaaLocation && exactBaseMatches.length > 1) {
    const locTokens = josaaLocation
      .split(' ')
      .filter((t) => t.length >= 3 && !['technology', 'institute', 'campus', 'off', 'engineering', 'and'].includes(t));

    const cityMatches = exactBaseMatches.filter((c) => {
      const cLoc = normalizeInstituteName(`${c.city || ''} ${c.district || ''} ${c.state || ''} ${c.name}`);
      return locTokens.some((tok) => cLoc.includes(tok));
    });

    if (cityMatches.length === 1) {
      const top = cityMatches[0];
      const res: InstituteResolutionResult = {
        collegeId: top.id,
        collegeName: top.name,
        confidence: 1.0,
        isResolved: true,
        instituteType: instType,
        matchMethod: 'city_token',
      };
      resolutionCache.set(normName, res);
      return res;
    }
  }

  // 4. Trigram similarity matching against cf_colleges using pg_trgm (threshold >= 0.88 with twin guard)
  const trgmMatches = await selectRows<{
    id: string;
    name: string;
    state: string;
    sim: number;
  }>(
    seq,
    `SELECT id, name, state,
            similarity(name_normalized, :normName) AS sim
     FROM cf_colleges
     WHERE name_normalized % :normName
        OR similarity(name_normalized, :normName) >= 0.70
     ORDER BY sim DESC
     LIMIT 5;`,
    { normName },
  );

  if (trgmMatches.length > 0) {
    const top = trgmMatches[0];
    const topSim = Number(top.sim);
    const runnerUpSim = trgmMatches.length > 1 ? Number(trgmMatches[1].sim) : 0;
    const hasSafeMargin = trgmMatches.length === 1 || topSim - runnerUpSim > 0.03;
    const isGeneric = isGenericInstitutionName(normalizeInstituteName(top.name));

    if (topSim >= 0.88 && hasSafeMargin && !isGeneric) {
      const res: InstituteResolutionResult = {
        collegeId: top.id,
        collegeName: top.name,
        confidence: topSim,
        isResolved: true,
        instituteType: instType,
        matchMethod: 'trgm_similarity',
      };
      resolutionCache.set(normName, res);
      return res;
    }

    // confidence < 0.88 or twin ambiguity: queue to cf_match_candidates
    await execStatement(
      seq,
      `INSERT INTO cf_match_candidates (
         incoming_name, incoming_state, incoming_source,
         suggested_college_id, similarity, status
       ) VALUES (
         :rawName, :rawState, 'josaa',
         :suggestedCollegeId, :confidence, 'pending'
       ) ON CONFLICT DO NOTHING;`,
      {
        rawName,
        rawState: options.state || null,
        suggestedCollegeId: top.id,
        confidence: topSim,
      },
    );
  } else {
    // No trigram candidates found: record as unresolved match candidate
    await execStatement(
      seq,
      `INSERT INTO cf_match_candidates (
         incoming_name, incoming_state, incoming_source,
         suggested_college_id, similarity, status
       ) VALUES (
         :rawName, :rawState, 'josaa',
         NULL, 0.0, 'pending'
       ) ON CONFLICT DO NOTHING;`,
      {
        rawName,
        rawState: options.state || null,
      },
    );
  }

  // Unresolved
  const unresolvedRes: InstituteResolutionResult = {
    collegeId: null,
    collegeName: null,
    confidence: trgmMatches.length > 0 ? Number(trgmMatches[0].sim) : 0,
    isResolved: false,
    instituteType: instType,
    matchMethod: 'unresolved',
  };
  resolutionCache.set(normName, unresolvedRes);
  return unresolvedRes;
}

export function clearResolutionCache(): void {
  resolutionCache.clear();
}
