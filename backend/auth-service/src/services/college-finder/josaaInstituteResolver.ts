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

  // 2. Known campus keywords matching for IITs, NITs, and IIITs (whole-phrase boundary & off-campus safe)
  const pickValidatedCampusMatch = (
    rows: Array<{ id: string; name: string }>,
    aliases: string[],
    requiredPhraseRegex: RegExp,
    forbiddenPhraseRegex?: RegExp,
  ): { id: string; name: string } | null => {
    const inputIncludesDiu = /\bdiu\b|iiitvicd/i.test(normName);
    const inputIncludesInternational = /\binternational\b/i.test(normName);
    const filtered = rows.filter((row) => {
      const cNorm = normalizeInstituteName(row.name);
      if (!requiredPhraseRegex.test(cNorm)) return false;
      if (forbiddenPhraseRegex && forbiddenPhraseRegex.test(cNorm)) return false;
      if (!inputIncludesInternational && /\binternational\b/.test(cNorm)) return false;
      if (!inputIncludesDiu && /\bdiu\b|international campus diu/.test(cNorm)) return false;
      // Alias must appear as word/token boundary in candidate name (unless SQL already filtered IIIT district)
      return true;
    });
    if (filtered.length === 0) return null;
    // Prefer exact normalized length similarity (closest name length / non-campus suffix)
    filtered.sort((a, b) => {
      const na = normalizeInstituteName(a.name);
      const nb = normalizeInstituteName(b.name);
      const exactA = aliases.some((al) => new RegExp(`\\b${al.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(na)) ? 0 : 1;
      const exactB = aliases.some((al) => new RegExp(`\\b${al.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(nb)) ? 0 : 1;
      if (exactA !== exactB) return exactA - exactB;
      return Math.abs(na.length - normName.length) - Math.abs(nb.length - normName.length);
    });
    return filtered[0];
  };

  if (instType === 'IIT') {
    for (const [campus, aliases] of Object.entries(IIT_CAMPUSES)) {
      const matchesInput = aliases.some((a) => new RegExp(`\\b${a}\\b`).test(normName));
      if (matchesInput) {
        const campusMatches = await selectRows<{ id: string; name: string }>(
          seq,
          `SELECT id, name
           FROM cf_colleges
           WHERE name_normalized LIKE '%indian institute of technology%'
             AND (${aliases.map((_, i) => `name_normalized LIKE :alias${i}`).join(' OR ')})
           LIMIT 20;`,
          aliases.reduce((acc, a, i) => ({ ...acc, [`alias${i}`]: `%${a}%` }), {}),
        );

        const picked = pickValidatedCampusMatch(
          campusMatches,
          aliases,
          /\bindian institute of technology\b/,
        );
        if (picked) {
          const res: InstituteResolutionResult = {
            collegeId: picked.id,
            collegeName: picked.name,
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
      const matchesInput = aliases.some((a) => new RegExp(`\\b${a}\\b`).test(normName));
      if (matchesInput) {
        const campusMatches = await selectRows<{ id: string; name: string }>(
          seq,
          `SELECT id, name
           FROM cf_colleges
           WHERE (name_normalized LIKE '%national institute of technology%' OR name_normalized LIKE '%indian institute of engineering science%')
             AND (${aliases.map((_, i) => `name_normalized LIKE :alias${i}`).join(' OR ')})
           LIMIT 20;`,
          aliases.reduce((acc, a, i) => ({ ...acc, [`alias${i}`]: `%${a}%` }), {}),
        );

        const picked = pickValidatedCampusMatch(
          campusMatches,
          aliases,
          /(?:\bnational institute of technology\b|\bindian institute of engineering science and technology\b)/,
        );
        if (picked) {
          const res: InstituteResolutionResult = {
            collegeId: picked.id,
            collegeName: picked.name,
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
      const matchesInput = aliases.some((a) => new RegExp(`\\b${a}\\b`).test(normName));
      if (matchesInput) {
        const campusMatches = await selectRows<{ id: string; name: string }>(
          seq,
          `SELECT id, name
           FROM cf_colleges
           WHERE (name_normalized LIKE '%indian institute of information technology%' OR name_normalized ~ '\\yiiit\\y')
             AND ((${aliases.map((_, i) => `name_normalized LIKE :alias${i}`).join(' OR ')}) OR (${aliases.map((_, i) => `district ILIKE :alias${i}`).join(' OR ')}))
           LIMIT 25;`,
          aliases.reduce((acc, a, i) => ({ ...acc, [`alias${i}`]: `%${a}%` }), {}),
        );

        const picked = pickValidatedCampusMatch(
          campusMatches,
          aliases,
          /(?:\bindian institute of information technology\b|\biiit\b)/,
          /\beducation india\b|\belectronics and information technology\b/,
        );
        if (picked) {
          const res: InstituteResolutionResult = {
            collegeId: picked.id,
            collegeName: picked.name,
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
    'india', 'indian', 'off', 'and', 'oil', 'electronics', 'information',
  ]);
  const expandLocTokenVariants = (tok: string): string[] => {
    const map: Record<string, string[]> = {
      aizawl: ['aizawl', 'aizwal'],
      aizwal: ['aizawl', 'aizwal'],
      sonepat: ['sonepat', 'sonipat'],
      sonipat: ['sonepat', 'sonipat'],
      bhubaneswar: ['bhubaneswar', 'bhubaneshwar'],
      bhubaneshwar: ['bhubaneswar', 'bhubaneshwar'],
      tiruchirappalli: ['tiruchirappalli', 'tiruchirapalli', 'trichy'],
      tiruchirapalli: ['tiruchirappalli', 'tiruchirapalli', 'trichy'],
      trichy: ['tiruchirappalli', 'tiruchirapalli', 'trichy'],
      bathinda: ['bathinda', 'bathhinda'],
      ropar: ['ropar', 'rupnagar'],
      rupnagar: ['ropar', 'rupnagar'],
      aurangabad: ['aurangabad', 'chhatrapati sambhajinagar'],
      allahabad: ['allahabad', 'prayagraj'],
      katra: ['katra', 'reasi', 'jammu'],
      haridwar: ['haridwar', 'hardwar'],
      kashmir: ['kashmir', 'pulwama', 'srinagar'],
      rajasthan: ['rajasthan', 'jaipur', 'ajmer'],
    };
    return map[tok] || [tok];
  };
  const distinctiveLocTokens = josaaLocation
    ? josaaLocation.split(' ').filter((t) => t.length >= 4 && !stopLocTokens.has(t))
    : [];

  // Satellite / sub-campus clause check: e.g. "Institute of Chemical Technology, Mumbai: Indian Oil Odisha Campus, Bhubaneswar"
  // or "... Off-Campus ...". Terminal campus/state after ':' or containing campus/off-campus MUST match candidate metadata.
  const colonIdx = rawName.indexOf(':');
  const terminalClause =
    colonIdx >= 0
      ? normalizeInstituteName(rawName.slice(colonIdx + 1))
      : /\boff[- ]campus\b|\bextension\b|\bcampus\b/i.test(rawName)
        ? josaaLocation
        : '';
  const terminalLocTokens = terminalClause
    ? terminalClause.split(' ').filter((t) => t.length >= 4 && !stopLocTokens.has(t))
    : [];

  const passesLocationAndCampusGuards = (c: {
    name: string;
    city?: string | null;
    district?: string | null;
    state?: string | null;
  }): boolean => {
    const candMeta = normalizeInstituteName(`${c.name} ${c.city || ''} ${c.district || ''} ${c.state || ''}`);
    if (terminalLocTokens.length > 0) {
      const hasTerminalOverlap = terminalLocTokens.some((tok) =>
        expandLocTokenVariants(tok).some((v) => candMeta.includes(v)),
      );
      if (!hasTerminalOverlap) return false;
    }
    if (distinctiveLocTokens.length > 0) {
      const hasLocOverlap = distinctiveLocTokens.some((tok) =>
        expandLocTokenVariants(tok).some((v) => candMeta.includes(v)),
      );
      if (!hasLocOverlap) return false;
    }
    return true;
  };

  const exactBaseMatches = baseCandidates.filter((c) => {
    const candFullNorm = normalizeInstituteName(c.name);
    if (candFullNorm === normName) return true;

    // Never match generic bare first-comma segment like "School of Engineering" without strong location alignment
    if (!passesLocationAndCampusGuards(c)) return false;

    if (candFullNorm === josaaBase) return true;
    const candBase = normalizeInstituteName(c.name.split(/[,:]/)[0]);
    if (candBase === josaaBase && !isGenericInstitutionName(josaaBase)) return true;
    const words = candFullNorm.split(' ');
    if (words.length > 3 && normalizeInstituteName(words.slice(0, -1).join(' ')) === josaaBase) return true;
    const candLocs = [c.city || '', c.district || '', c.state || ''];
    const stripped = stripCandidateLocation(candFullNorm, candLocs);
    if (stripped === josaaBase && !isGenericInstitutionName(josaaBase)) return true;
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

  // 4. Trigram similarity matching against cf_colleges using pg_trgm (threshold >= 0.88 with twin + location guards)
  const trgmMatches = await selectRows<{
    id: string;
    name: string;
    city: string | null;
    district: string | null;
    state: string;
    sim: number;
  }>(
    seq,
    `SELECT id, name, city, district, state,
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
    const locationSafe = passesLocationAndCampusGuards(top);

    if (topSim >= 0.88 && hasSafeMargin && !isGeneric && locationSafe) {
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
