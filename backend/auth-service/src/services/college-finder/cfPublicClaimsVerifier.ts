import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { QueryTypes, Sequelize } from 'sequelize';

function resolveRepoRoot(): string {
  let dir = __dirname;
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(dir, 'frontend', 'public', 'llms.txt'))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(__dirname, '../../../../..');
}

const repoRoot = resolveRepoRoot();

async function getSequelize(): Promise<Sequelize> {
  if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test' && !process.env.DB_NAME) {
    process.env.CF_USE_DEV_ENV = 'true';
    const devEnvLocal = path.resolve(repoRoot, 'backend/auth-service/.env.dev');
    const devEnvRoot = path.resolve(repoRoot, '.env.dev');
    if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
    else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });
  }
  const mod = await import('../../config/database');
  return mod.default;
}

export interface DbClaimMetrics {
  dbHost: string;
  dbName: string;
  collegesTotal: number;
  collegesNonFixture: number;
  collegesByCategory: Record<string, number>;
  cutoffsTotal: number;
  cutoffYears: number[];
  cutoffsJosaaInstitutions: number;
  cutoffsJosaaRows: number;
  cutoffsJosaaGroups: { iit: number; nit: number; iiit: number; gfti: number };
  cutoffsMccInstitutions: number;
  cutoffsMccRows: number;
  cutoffsSampleRows: number;
  sourcesTotal: number;
  programsTotal: number;
  intakeTotal: number;
  placementsRows: number;
  placementsDistinctColleges: number;
  rankingsRows: number;
  rankingsDistinctColleges: number;
  embeddingsCount: number;
  embeddingDimension: number;
  accreditationsTotal: number;
  accreditationsDistinctColleges: number;
  accreditationsByBody: Record<string, number>;
  recognitionTotal: number;
  recognitionByType: Record<string, number>;
  managementProfiles: number;
  feesTotal: number;
  feeComponentsTotal: number;
  officialLinksTotal: number;
  campusInfraTotal: number;
  deadlinesTotal: number;
  importRunsTotal: number;
  importRawFilesTotal: number;
  cutoffModelParamsTotal: number;
}

export interface ClaimCheckFailure {
  file: string;
  rule: string;
  expected: string;
  actual: string;
}

export interface PublicClaimsReport {
  metrics: DbClaimMetrics;
  checksRun: number;
  failures: ClaimCheckFailure[];
}

function parseIntNum(s: string): number {
  return parseInt(s.replace(/,/g, ''), 10);
}

const USER_FACING_VERIFIED_CHECK_FILES = new Set([
  'frontend/public/llms.txt',
  'frontend/public/llms-full.txt',
  'frontend/postbuild.js',
  'frontend/src/pages/CollegesPage.tsx',
  'frontend/src/features/college-finder/pages/TransparencyPage.tsx',
  'frontend/src/features/college-finder/pages/PredictorMethodologyPage.tsx',
  'frontend/src/features/college-finder/pages/AdvisorChatPage.tsx',
  'frontend/src/features/college-finder/pages/CollegeComparePage.tsx',
  'frontend/src/features/college-finder/pages/CollegeDetailPage.tsx',
  'frontend/src/features/college-finder/pages/CollegeVerifyPage.tsx',
  'frontend/src/features/college-finder/pages/CounsellingHubPage.tsx',
  'frontend/src/features/college-finder/pages/CollegeProgrammaticListingPage.tsx',
  'frontend/src/features/college-finder/pages/ManagementProfileFitPage.tsx',
  'frontend/src/features/college-finder/utils/seoHelpers.ts',
  'frontend/src/features/college-finder/utils/seoMeta.ts',
  'backend/auth-service/src/services/college-finder/cfAgentV2.service.ts',
  'backend/auth-service/src/services/college-finder/cfChat.service.ts',
  'backend/auth-service/src/services/college-finder/cfClaimGroundingValidator.ts',
  'backend/auth-service/src/services/college-finder/cfFreshnessMonitorService.ts',
]);

function extractUserFacingProseForVerifiedCheck(file: string, content: string): string {
  if (file.endsWith('.txt')) {
    return content;
  }

  let scoped = content;
  if (file === 'frontend/postbuild.js') {
    const startIdx = content.indexOf('async function prerenderAll()');
    const colStart = content.indexOf("path: '/colleges'");
    const colEnd = content.indexOf("path: '/contact'");
    const sitemapEnd = content.indexOf('verifySitemaps(buildDir)');
    const parts: string[] = [];
    if (colStart !== -1 && colEnd > colStart) {
      parts.push(content.slice(colStart, colEnd));
    }
    if (startIdx !== -1) {
      parts.push(sitemapEnd > startIdx ? content.slice(startIdx, sitemapEnd) : content.slice(startIdx));
    }
    if (parts.length > 0) {
      scoped = parts.join('\n');
    }
  }

  // Strip comments (JS, TS, and JSX {/* ... */})
  const withoutComments = scoped
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ');

  const snippets: string[] = [];

  // Extract string literals & template text segments (excluding ${...} JS expressions inside templates)
  for (const m of withoutComments.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
    const raw = m[1] === '`' ? m[2].replace(/\$\{[\s\S]*?\}/g, ' ') : m[2];
    const s = raw.trim();
    if (
      s.length > 0 &&
      !/^[a-z0-9_.:/\-]+$/i.test(s) && // ignore single identifier/URL/CSS tokens or exact 'verified' enum
      !/\bSELECT\b|\bFROM\b|\bWHERE\b|\bORDER BY\b|\bINSERT\b/i.test(s) && // ignore SQL queries
      !/^\s*\[[^\]]+\]/.test(s) && // ignore logger prefix tags like "[Agent v2] ..."
      !/^(?:[a-z0-9:/[\].-]+-)+\S*(?:\s+(?:[a-z0-9:/[\].-]+-)+\S*)*$/i.test(s) // ignore Tailwind class strings
    ) {
      snippets.push(s);
    }
  }

  // Extract JSX text content between tags (ignoring simple expressions)
  if (file.endsWith('.tsx')) {
    for (const m of withoutComments.matchAll(/>([^<>{}]+)</g)) {
      const t = m[1].trim();
      if (t.length > 0) snippets.push(t);
    }
  }

  return snippets.join('\n');
}

async function scalarInt(sequelize: Sequelize, sql: string): Promise<number> {
  const rows = await sequelize.query<{ v: string | number }>(sql, { type: QueryTypes.SELECT });
  return Number(rows[0]?.v ?? 0);
}

export async function closeVerifyDb(): Promise<void> {
  const sequelize = await getSequelize();
  await sequelize.close();
}

export async function fetchDbClaimMetrics(): Promise<DbClaimMetrics> {
  const sequelize = await getSequelize();
  const cfg = sequelize.config;
  const dbHost = String(cfg.host || process.env.DB_HOST || '127.0.0.1');
  const dbName = String(cfg.database || process.env.DB_NAME || 'unknown');

  const [
    collegesTotal,
    collegesNonFixture,
    catRows,
    cutoffsTotal,
    yearRows,
    cutoffsJosaaInstitutions,
    cutoffsJosaaRows,
    josaaGrpRows,
    cutoffsMccInstitutions,
    cutoffsMccRows,
    cutoffsSampleRows,
    sourcesTotal,
    programsTotal,
    intakeTotal,
    placementsRows,
    placementsDistinctColleges,
    rankingsRows,
    rankingsDistinctColleges,
    embeddingsCount,
    dimRows,
    accreditationsTotal,
    accreditationsDistinctColleges,
    accredBodyRows,
    recognitionTotal,
    recogTypeRows,
    managementProfiles,
    feesTotal,
    feeComponentsTotal,
    officialLinksTotal,
    campusInfraTotal,
    deadlinesTotal,
    importRunsTotal,
    importRawFilesTotal,
    cutoffModelParamsTotal,
  ] = await Promise.all([
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_colleges'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_colleges WHERE is_fixture = FALSE'),
    sequelize.query<{ k: string; v: number }>(
      'SELECT institution_category AS k, count(*)::int AS v FROM cf_colleges WHERE is_fixture = FALSE GROUP BY 1',
      { type: QueryTypes.SELECT }
    ),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_cutoffs'),
    sequelize.query<{ year: number }>('SELECT DISTINCT year::int AS year FROM cf_cutoffs ORDER BY year', {
      type: QueryTypes.SELECT,
    }),
    scalarInt(sequelize, "SELECT count(DISTINCT college_id)::int AS v FROM cf_cutoffs WHERE counselling_body = 'JoSAA'"),
    scalarInt(sequelize, "SELECT count(*)::int AS v FROM cf_cutoffs WHERE counselling_body = 'JoSAA'"),
    sequelize.query<{ k: string; v: number }>(
      `SELECT
         CASE
           WHEN name ILIKE '%Indian Institute of Technology%' AND name NOT ILIKE '%Information Technology%' THEN 'iit'
           WHEN name ILIKE '%National Institute of Technology%' OR name ILIKE '%IIEST%' OR name ILIKE '%Indian Institute of Engineering Science and Technology%' THEN 'nit'
           WHEN name ILIKE '%Indian Institute of Information Technology%' OR name ILIKE '%IIIT%' THEN 'iiit'
           ELSE 'gfti'
         END AS k,
         count(*)::int AS v
       FROM cf_colleges
       WHERE id IN (SELECT DISTINCT college_id FROM cf_cutoffs WHERE counselling_body = 'JoSAA')
       GROUP BY 1`,
      { type: QueryTypes.SELECT }
    ),
    scalarInt(sequelize, "SELECT count(DISTINCT college_id)::int AS v FROM cf_cutoffs WHERE counselling_body = 'MCC'"),
    scalarInt(sequelize, "SELECT count(*)::int AS v FROM cf_cutoffs WHERE counselling_body = 'MCC'"),
    scalarInt(sequelize, "SELECT count(*)::int AS v FROM cf_cutoffs WHERE counselling_body NOT IN ('JoSAA', 'MCC')"),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_sources'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_programs'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_program_intake_history'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_placements'),
    scalarInt(sequelize, 'SELECT count(DISTINCT college_id)::int AS v FROM cf_placements'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_rankings'),
    scalarInt(sequelize, 'SELECT count(DISTINCT college_id)::int AS v FROM cf_rankings'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_college_embeddings'),
    sequelize.query<{ dim: number }>(
      "SELECT atttypmod::int AS dim FROM pg_attribute WHERE attrelid = 'cf_college_embeddings'::regclass AND attname = 'embedding'",
      { type: QueryTypes.SELECT }
    ),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_accreditations'),
    scalarInt(sequelize, 'SELECT count(DISTINCT college_id)::int AS v FROM cf_accreditations'),
    sequelize.query<{ k: string; v: number }>(
      'SELECT body AS k, count(*)::int AS v FROM cf_accreditations GROUP BY body',
      { type: QueryTypes.SELECT }
    ),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_recognition_lists'),
    sequelize.query<{ k: string; v: number }>(
      'SELECT list_type AS k, count(*)::int AS v FROM cf_recognition_lists GROUP BY list_type',
      { type: QueryTypes.SELECT }
    ),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_management_profiles'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_fees'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_fee_components'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_official_links'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_campus_infrastructure'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_application_deadlines'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_import_runs'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_import_raw_files'),
    scalarInt(sequelize, 'SELECT count(*)::int AS v FROM cf_cutoff_model_params'),
  ]);

  const toMap = (rows: Array<{ k: string; v: number }>): Record<string, number> =>
    rows.reduce((acc, r) => ({ ...acc, [r.k]: Number(r.v) }), {} as Record<string, number>);

  const jMap = toMap(josaaGrpRows);

  return {
    dbHost,
    dbName,
    collegesTotal,
    collegesNonFixture,
    collegesByCategory: toMap(catRows),
    cutoffsTotal,
    cutoffYears: yearRows.map((r) => Number(r.year)),
    cutoffsJosaaInstitutions,
    cutoffsJosaaRows,
    cutoffsJosaaGroups: {
      iit: jMap.iit || 0,
      nit: jMap.nit || 0,
      iiit: jMap.iiit || 0,
      gfti: jMap.gfti || 0,
    },
    cutoffsMccInstitutions,
    cutoffsMccRows,
    cutoffsSampleRows,
    sourcesTotal,
    programsTotal,
    intakeTotal,
    placementsRows,
    placementsDistinctColleges,
    rankingsRows,
    rankingsDistinctColleges,
    embeddingsCount,
    embeddingDimension: Number(dimRows[0]?.dim ?? 0),
    accreditationsTotal,
    accreditationsDistinctColleges,
    accreditationsByBody: toMap(accredBodyRows),
    recognitionTotal,
    recognitionByType: toMap(recogTypeRows),
    managementProfiles,
    feesTotal,
    feeComponentsTotal,
    officialLinksTotal,
    campusInfraTotal,
    deadlinesTotal,
    importRunsTotal,
    importRawFilesTotal,
    cutoffModelParamsTotal,
  };
}

export function validatePublicContentAgainstDb(
  filesContent: Record<string, string>,
  m: DbClaimMetrics
): { checksRun: number; failures: ClaimCheckFailure[] } {
  const failures: ClaimCheckFailure[] = [];
  let checksRun = 0;

  const assertMatch = (
    file: string,
    rule: string,
    text: string,
    regex: RegExp,
    checker: (match: RegExpMatchArray) => { ok: boolean; expected: string; actual: string }
  ) => {
    checksRun++;
    const match = text.match(regex);
    if (!match) {
      failures.push({ file, rule, expected: `Pattern ${regex}`, actual: 'NOT FOUND in file' });
      return;
    }
    const res = checker(match);
    if (!res.ok) {
      failures.push({ file, rule, expected: res.expected, actual: res.actual });
    }
  };

  const assertForbidden = (file: string, rule: string, text: string, regex: RegExp) => {
    checksRun++;
    const match = text.match(regex);
    if (match) {
      failures.push({ file, rule, expected: 'Absent', actual: `Found forbidden text: "${match[0]}"` });
    }
  };

  const minYear = m.cutoffYears[0];
  const maxYear = m.cutoffYears[m.cutoffYears.length - 1];

  // Shared coverage validator for llms.txt, llms-full.txt, STATE.md (summary), and AUDIT_V2.md
  const checkCoverageNumbers = (file: string, content: string, requireFullSummary: boolean) => {
    // 1. Cutoffs total, years, JoSAA/MCC/sample
    assertMatch(
      file,
      'Cutoffs total rows, year range, JoSAA institutions, MCC, sample rows',
      content,
      /(\d[\d,]*)\s+rows\s+across\s+(\d+)\s+years\s+\((\d{4})[–-](\d{4})\);\s+JoSAA\/CSAB\s+\((\d[\d,]*)\s+institutions,\s+(\d[\d,]*)\s+rows\)\s+and\s+MCC\s+NEET-UG\s+\((\d[\d,]*)\s+institutions,\s+(\d[\d,]*)\s+allotment-derived unverified rows\)[\s\S]*?sample coverage \((\d[\d,]*)\s+total rows\)/i,
      (mt) => {
        const actual = `${mt[1]} rows / ${mt[2]} yrs (${mt[3]}-${mt[4]}) / JoSAA ${mt[5]} (${mt[6]}) / MCC ${mt[7]} (${mt[8]}) / sample ${mt[9]}`;
        const expected = `${m.cutoffsTotal.toLocaleString()} rows / ${m.cutoffYears.length} yrs (${minYear}-${maxYear}) / JoSAA ${m.cutoffsJosaaInstitutions} (${m.cutoffsJosaaRows.toLocaleString()}) / MCC ${m.cutoffsMccInstitutions} (${m.cutoffsMccRows.toLocaleString()}) / sample ${m.cutoffsSampleRows}`;
        const ok =
          parseIntNum(mt[1]) === m.cutoffsTotal &&
          parseIntNum(mt[2]) === m.cutoffYears.length &&
          parseIntNum(mt[3]) === minYear &&
          parseIntNum(mt[4]) === maxYear &&
          parseIntNum(mt[5]) === m.cutoffsJosaaInstitutions &&
          parseIntNum(mt[6]) === m.cutoffsJosaaRows &&
          parseIntNum(mt[7]) === m.cutoffsMccInstitutions &&
          parseIntNum(mt[8]) === m.cutoffsMccRows &&
          parseIntNum(mt[9]) === m.cutoffsSampleRows;
        return { ok, expected, actual };
      }
    );

    if (requireFullSummary) {
      // 2. Total institutions + dev total
      assertMatch(
        file,
        'Total institutions (statutory vs total with fixtures)',
        content,
        /Total (?:Master )?Institutions\*\*:\s+([\d,]+)\s+statutory[^(\n]+\(([\d,]+)\s+total rows/i,
        (mt) => ({
          ok: parseIntNum(mt[1]) === m.collegesNonFixture && parseIntNum(mt[2]) === m.collegesTotal,
          expected: `${m.collegesNonFixture.toLocaleString()} statutory / ${m.collegesTotal.toLocaleString()} total`,
          actual: `${mt[1]} / ${mt[2]}`,
        })
      );

      // 3. Programs & intake
      assertMatch(
        file,
        'AICTE & JoSAA approved programs and intake history',
        content,
        /(\d[\d,]*)\s+approved degree programs with\s+(\d[\d,]*)\s+multi-year intake records/i,
        (mt) => ({
          ok: parseIntNum(mt[1]) === m.programsTotal && parseIntNum(mt[2]) === m.intakeTotal,
          expected: `${m.programsTotal.toLocaleString()} programs, ${m.intakeTotal.toLocaleString()} intake rows`,
          actual: `${mt[1]} programs, ${mt[2]} intake rows`,
        })
      );

      // 4. Placements (DISTINCT colleges vs total records)
      assertMatch(
        file,
        'NIRF placements distinct colleges and records',
        content,
        /(\d[\d,]*)\s+distinct institutions\s+\((\d[\d,]*)\s+3-year graduating cohort placement salary records/i,
        (mt) => ({
          ok: parseIntNum(mt[1]) === m.placementsDistinctColleges && parseIntNum(mt[2]) === m.placementsRows,
          expected: `${m.placementsDistinctColleges} distinct institutions (${m.placementsRows} records)`,
          actual: `${mt[1]} distinct institutions (${mt[2]} records)`,
        })
      );

      // 5. Rankings (distinct colleges & rows)
      assertMatch(
        file,
        'NIRF rankings distinct colleges and records',
        content,
        /NIRF Rankings\*\*:\s+(\d[\d,]*)\s+distinct institutions\s+\((\d[\d,]*)\s+ranking records/i,
        (mt) => ({
          ok: parseIntNum(mt[1]) === m.rankingsDistinctColleges && parseIntNum(mt[2]) === m.rankingsRows,
          expected: `${m.rankingsDistinctColleges} distinct institutions (${m.rankingsRows} records)`,
          actual: `${mt[1]} distinct institutions (${mt[2]} records)`,
        })
      );

      // 6. Management profiles
      assertMatch(
        file,
        'Management profiles count',
        content,
        /Management Profiles\*\*:\s+(\d[\d,]*)\s+premier Indian B-schools/i,
        (mt) => ({
          ok: parseIntNum(mt[1]) === m.managementProfiles,
          expected: String(m.managementProfiles),
          actual: mt[1],
        })
      );

      // 7. Embeddings count & vector dimension
      assertMatch(
        file,
        'Vector embeddings count and dimension',
        content,
        /Vector Embeddings\*\*:\s+(\d[\d,]*)\s+institutions embedded\s+\((\d+)-dim\)/i,
        (mt) => ({
          ok: parseIntNum(mt[1]) === m.embeddingsCount && parseIntNum(mt[2]) === m.embeddingDimension,
          expected: `${m.embeddingsCount} (${m.embeddingDimension}-dim)`,
          actual: `${mt[1]} (${mt[2]}-dim)`,
        })
      );

      // 8. Accreditations total, distinct institutions, and breakdown by body
      assertMatch(
        file,
        'Accreditations records, distinct institutions, and per-body counts',
        content,
        /(\d[\d,]*)\s+accreditation records in `cf_accreditations` covering\s+(\d[\d,]*)\s+distinct institutions across 7 bodies \(NAAC:\s+(\d+),\s+BCI:\s+(\d+),\s+NBA:\s+(\d+),\s+INC:\s+(\d+),\s+COA:\s+(\d+),\s+NMC:\s+(\d+),\s+PCI:\s+(\d+)/i,
        (mt) => {
          const ok =
            parseIntNum(mt[1]) === m.accreditationsTotal &&
            parseIntNum(mt[2]) === m.accreditationsDistinctColleges &&
            parseIntNum(mt[3]) === (m.accreditationsByBody.NAAC || 0) &&
            parseIntNum(mt[4]) === (m.accreditationsByBody.BCI || 0) &&
            parseIntNum(mt[5]) === (m.accreditationsByBody.NBA || 0) &&
            parseIntNum(mt[6]) === (m.accreditationsByBody.INC || 0) &&
            parseIntNum(mt[7]) === (m.accreditationsByBody.COA || 0) &&
            parseIntNum(mt[8]) === (m.accreditationsByBody.NMC || 0) &&
            parseIntNum(mt[9]) === (m.accreditationsByBody.PCI || 0);
          return {
            ok,
            expected: `${m.accreditationsTotal} rows / ${m.accreditationsDistinctColleges} colleges (NAAC:${m.accreditationsByBody.NAAC}, BCI:${m.accreditationsByBody.BCI}, NBA:${m.accreditationsByBody.NBA}, INC:${m.accreditationsByBody.INC}, COA:${m.accreditationsByBody.COA}, NMC:${m.accreditationsByBody.NMC}, PCI:${m.accreditationsByBody.PCI})`,
            actual: `${mt[1]} rows / ${mt[2]} colleges (NAAC:${mt[3]}, BCI:${mt[4]}, NBA:${mt[5]}, INC:${mt[6]}, COA:${mt[7]}, NMC:${mt[8]}, PCI:${mt[9]})`,
          };
        }
      );

      // 9. Recognition lists total & by type
      assertMatch(
        file,
        'Recognition lists total and type breakdown',
        content,
        /Scam Shield\*\*:\s+(\d[\d,]*)\s+records in `cf_recognition_lists` \((\d+)\s+fake universities and\s+(\d+)\s+unapproved institutes\)/i,
        (mt) => ({
          ok:
            parseIntNum(mt[1]) === m.recognitionTotal &&
            parseIntNum(mt[2]) === (m.recognitionByType.fake_university || 0) &&
            parseIntNum(mt[3]) === (m.recognitionByType.unapproved_institute || 0),
          expected: `${m.recognitionTotal} (${m.recognitionByType.fake_university} fake, ${m.recognitionByType.unapproved_institute} unapproved)`,
          actual: `${mt[1]} (${mt[2]} fake, ${mt[3]} unapproved)`,
        })
      );

      // 10. Sources
      assertMatch(
        file,
        'Registered statutory sources count',
        content,
        /(?:Registered Sources|Primary Sources)\*\*:\s+(\d[\d,]*)\s+statutory sources/i,
        (mt) => ({
          ok: parseIntNum(mt[1]) === m.sourcesTotal,
          expected: String(m.sourcesTotal),
          actual: mt[1],
        })
      );
    }
  };

  for (const [file, content] of Object.entries(filesContent)) {
    // Global negative anti-claim guards across every checked public file & doc
    assertForbidden(file, 'No stale 1536-dim claim', content, /1536[\s-]*dim/i);
    assertForbidden(file, 'No "45 institutions" accreditation confusion', content, /(?:45\s+institutions\b(?=[^\n]*(?:accredit|NAAC|NBA))|45\s+institutional\s+accreditations?\b|45\s+accreditations?\b(?!\s*(?:records|rows)))/i);
    assertForbidden(file, 'No "150 institutions" placement confusion', content, /150\s+(?:NIRF\s+DCS\s+)?institutions?\b|150\s+(?:NIRF\s+DCS\s+)?institutional\s+placement/i);
    assertForbidden(file, 'No stale 306,835 cutoffs claim', content, /306,?835/);
    assertForbidden(file, 'No stale 14,800+ AICTE claim', content, /14,?800\+?/);
    assertForbidden(file, 'No stale 200 NIRF DCS claim', content, /200\s+NIRF\s+DCS/i);
    assertForbidden(file, 'No stale 28 B-schools claim', content, /28\s+(?:premier\s+|Indian\s+)?B-schools/i);
    assertForbidden(file, 'No stale 20 fake universities claim', content, /20\s+fake\s+universit/i);
    assertForbidden(file, 'No stale 2016 cutoff range claim', content, /2016\s*[–\-\/]\s*202[46]/);
    assertForbidden(file, 'No "verified" label on MCC/allotment-derived rows', content, /\bMCC\b[^\n.]*\bverified\b|\bverified\b[^\n.]*\bderived_from_allotment\b/i);
    assertForbidden(file, 'No stale +10.07% / 10.1% headline claim', content, /\+?10\.07%|\+?10\.1%\s+(?:improvement|Brier)/i);
    assertForbidden(file, 'No partially in-sample +6.24% pooled headline claim', content, /\+?6\.24%|81\.7%\s*\(Safe/i);
    assertForbidden(file, 'No stale 0.1617 / 63.9% pre-C6 Brier claim', content, /0\.1617|63\.9%/);
    assertForbidden(file, 'No stale pre-C7-purge 0.1667 / +5.77% / 310,104 claim', content, /0\.1667|\+?5\.77%|310,?104|308,?740|32,?053|310,?035/);
    assertForbidden(file, 'No stale pre-C8-approval 0.1668 / +5.71% / +12.29% / 309,828 / 32,029 claim', content, /0\.1668|\+?5\.71%|\+?12\.29%|309,?828|308,?464|32,?029/);
    assertForbidden(file, 'No "100% grounding" claim from offline guardrail harness', content, /100(?:\.0)?%\s*(?:grounding|grounded)|grounding\s*pass\s*rate[:*\s]*100/i);
    assertForbidden(file, 'No offline guardrail latency passed off as LLM eval latency', content, /p50\s*=\s*50\s*ms|p95\s*=\s*81\s*ms|p50\s+latency\s+42\s*ms/i);
    if (USER_FACING_VERIFIED_CHECK_FILES.has(file)) {
      const prose = extractUserFacingProseForVerifiedCheck(file, content);
      assertForbidden(file, 'No "verified" word in user-facing strings', prose, /\bverified\b/i);
    }

    if (file === 'frontend/public/llms.txt') {
      // Compact llms.txt index delegates granular table statistics to llms-full.txt;
      // still verify canonical link to llms-full.txt and reject any inaccurate injected row counts.
      assertMatch(
        file,
        'llms.txt links to llms-full.txt for full technical specification',
        content,
        /https:\/\/careerpilot\.software\/llms-full\.txt/i,
        (mt) => ({ ok: Boolean(mt[0]), expected: 'https://careerpilot.software/llms-full.txt', actual: mt[0] || 'missing' })
      );
      checksRun++;
      for (const mRow of content.matchAll(/\b(\d[\d,]*)\s+rows\b/gi)) {
        const val = parseIntNum(mRow[1]);
        const allowedRowCounts = new Set([
          m.cutoffsTotal,
          m.cutoffsJosaaRows,
          m.cutoffsMccRows,
          m.cutoffsSampleRows,
          m.collegesTotal,
          m.collegesNonFixture,
          m.accreditationsTotal,
          m.recognitionTotal,
          m.rankingsRows,
          m.placementsRows,
          m.intakeTotal,
        ]);
        if (!allowedRowCounts.has(val)) {
          failures.push({
            file,
            rule: 'No inaccurate numeric row count claim in llms.txt',
            expected: `Known DB row count or omission`,
            actual: `${mRow[1]} rows`,
          });
        }
      }
    }

    if (file === 'frontend/public/llms-full.txt') {
      checkCoverageNumbers(file, content, true);
    }

    if (file === 'docs/college-finder/AUDIT_V2.md') {
      assertMatch(
        file,
        'AUDIT_V2 Total Institutions & Real AISHE breakdown',
        content,
        /\*\*Total Institutions \(`cf_colleges`\)\*\*\s*\|\s*\*\*([\d,]+)\*\*[\s\S]*?\*\*Real AISHE Institutions\*\*\s*\|\s*\*\*([\d,]+)\*\*\s*\|\s*[\d,]+\s*\|\s*([\d,]+)\s+Colleges,\s*([\d,]+)\s+Univ,\s*([\d,]+)\s+Standalone/i,
        (mt) => ({
          ok:
            parseIntNum(mt[1]) === m.collegesTotal &&
            parseIntNum(mt[2]) === m.collegesNonFixture &&
            parseIntNum(mt[3]) === (m.collegesByCategory.college || 0) &&
            parseIntNum(mt[4]) === (m.collegesByCategory.university || 0) &&
            parseIntNum(mt[5]) === (m.collegesByCategory.standalone || 0),
          expected: `${m.collegesTotal} / ${m.collegesNonFixture} (${m.collegesByCategory.college} colleges, ${m.collegesByCategory.university} univ, ${m.collegesByCategory.standalone} standalone)`,
          actual: `${mt[1]} / ${mt[2]} (${mt[3]} colleges, ${mt[4]} univ, ${mt[5]} standalone)`,
        })
      );
      assertMatch(
        file,
        'AUDIT_V2 Cutoffs, Sources, Rankings, Embeddings table',
        content,
        /\*\*Total Cutoff Rows \(`cf_cutoffs`\)\*\*\s*\|\s*\*\*([\d,]+)\*\*[\s\S]*?\*\*Total Registered Sources \(`cf_sources`\)\*\*\s*\|\s*\*\*([\d,]+)\*\*[\s\S]*?\*\*NIRF Rankings \(`cf_rankings`\)\*\*\s*\|\s*\*\*([\d,]+)\*\*[^|]*\|\s*—\s*\|\s*(\d+)\s+distinct[\s\S]*?\*\*Vector Embeddings \(`cf_college_embeddings`\)\*\*\s*\|\s*\*\*([\d,]+)\*\*[^|]*\|[^|]*\|\s*(\d+)\s+distinct[^`]*`vector\((\d+)\)`/i,
        (mt) => ({
          ok:
            parseIntNum(mt[1]) === m.cutoffsTotal &&
            parseIntNum(mt[2]) === m.sourcesTotal &&
            parseIntNum(mt[3]) === m.rankingsRows &&
            parseIntNum(mt[4]) === m.rankingsDistinctColleges &&
            parseIntNum(mt[5]) === m.embeddingsCount &&
            parseIntNum(mt[6]) === m.embeddingsCount &&
            parseIntNum(mt[7]) === m.embeddingDimension,
          expected: `${m.cutoffsTotal} / ${m.sourcesTotal} / ${m.rankingsRows}(${m.rankingsDistinctColleges}) / ${m.embeddingsCount}(${m.embeddingDimension})`,
          actual: `${mt[1]} / ${mt[2]} / ${mt[3]}(${mt[4]}) / ${mt[5]}(${mt[7]})`,
        })
      );
      assertMatch(
        file,
        'AUDIT_V2 JoSAA institutional count and breakdown',
        content,
        /\*\*JoSAA \/ CSAB\*\*:\s*(\d+)\s+unique institutions\s+\((\d+)\s+IITs,\s*(\d+)\s+NITs\/IIEST,\s*(\d+)\s+IIITs,\s*(\d+)\s+GFTIs/i,
        (mt) => ({
          ok:
            parseIntNum(mt[1]) === m.cutoffsJosaaInstitutions &&
            parseIntNum(mt[2]) === m.cutoffsJosaaGroups.iit &&
            parseIntNum(mt[3]) === m.cutoffsJosaaGroups.nit &&
            parseIntNum(mt[4]) === m.cutoffsJosaaGroups.iiit &&
            parseIntNum(mt[5]) === m.cutoffsJosaaGroups.gfti,
          expected: `${m.cutoffsJosaaInstitutions} (${m.cutoffsJosaaGroups.iit} IIT, ${m.cutoffsJosaaGroups.nit} NIT, ${m.cutoffsJosaaGroups.iiit} IIIT, ${m.cutoffsJosaaGroups.gfti} GFTI)`,
          actual: `${mt[1]} (${mt[2]} IIT, ${mt[3]} NIT, ${mt[4]} IIIT, ${mt[5]} GFTI)`,
        })
      );
      assertMatch(
        file,
        'AUDIT_V2 AICTE programs & intake, Placements distinct colleges, MCC distinct colleges, Accreditations, Scam Shield',
        content,
        /\*\*AICTE Seat Matrix\*\*:\s*([\d,]+)\s+approved programs with\s+([\d,]+)\s+sanctioned intake[\s\S]*?-\s*([\d,]+)\s+distinct institutions\s+\((\d[\d,]*)\s+3-year graduating cohort NIRF DCS placement records[\s\S]*?\*\*Institutions Covered\*\*:\s*(\d+)\s+distinct institutions in MCC AIQ \(`([\d,]+)`\s+Round 1[\s\S]*?\*\*NAAC & NBA\*\*:\s*(\d+)\s+total accreditation rows in `cf_accreditations` across\s+(\d+)\s+distinct institutions[\s\S]*?\*\*UGC Scam Shield\*\*:\s*(\d+)\s+total rows in `cf_recognition_lists`\s+\((\d+)\s+fake universities and\s+(\d+)\s+unapproved institutes/i,
        (mt) => ({
          ok:
            parseIntNum(mt[1]) === m.programsTotal &&
            parseIntNum(mt[2]) === m.intakeTotal &&
            parseIntNum(mt[3]) === m.placementsDistinctColleges &&
            parseIntNum(mt[4]) === m.placementsRows &&
            parseIntNum(mt[5]) === m.cutoffsMccInstitutions &&
            parseIntNum(mt[6]) === m.cutoffsMccRows &&
            parseIntNum(mt[7]) === m.accreditationsTotal &&
            parseIntNum(mt[8]) === m.accreditationsDistinctColleges &&
            parseIntNum(mt[9]) === m.recognitionTotal &&
            parseIntNum(mt[10]) === (m.recognitionByType.fake_university || 0) &&
            parseIntNum(mt[11]) === (m.recognitionByType.unapproved_institute || 0),
          expected: `prog:${m.programsTotal}/${m.intakeTotal} plac:${m.placementsDistinctColleges}/${m.placementsRows} mcc:${m.cutoffsMccInstitutions}/${m.cutoffsMccRows} acc:${m.accreditationsTotal}/${m.accreditationsDistinctColleges} rec:${m.recognitionTotal}(${m.recognitionByType.fake_university}/${m.recognitionByType.unapproved_institute})`,
          actual: `prog:${mt[1]}/${mt[2]} plac:${mt[3]}/${mt[4]} mcc:${mt[5]}/${mt[6]} acc:${mt[7]}/${mt[8]} rec:${mt[9]}(${mt[10]}/${mt[11]})`,
        })
      );
    }

    if (file === 'docs/college-finder/STATE.md') {
      // Check the Honest Platform Coverage Summary block in STATE.md Phase 13 Task 8
      assertMatch(
        file,
        'STATE.md Phase 13 Honest Platform Coverage Summary block',
        content,
        /Total institutions:\s+([\d,]+)\s+statutory institutions[\s\S]*?\(([\d,]+)\s+total rows[\s\S]*?Cutoffs:\s+([\d,]+)\s+rows across\s+(\d+)\s+years\s+\((\d{4})[–-](\d{4})\);\s+JoSAA\/CSAB\s+\((\d+)\s+institutions,\s+([\d,]+)\s+rows\)\s+and\s+MCC\s+NEET-UG\s+\((\d+)\s+institutions,\s+([\d,]+)\s+allotment-derived unverified rows\)[\s\S]*?sample coverage\s+\((\d+)\s+total rows\)[\s\S]*?Programs:\s+([\d,]+)\s+AICTE\/JoSAA approved degree programs with\s+([\d,]+)\s+intake records[\s\S]*?Placements:\s+(\d+)\s+distinct institutions\s+\((\d+)\s+3-year graduating cohort NIRF DCS placement records[\s\S]*?Rankings:\s+(\d+)\s+distinct institutions\s+\((\d+)\s+ranking records[\s\S]*?Management:\s+(\d+)\s+premier B-school[\s\S]*?Vector Embeddings:\s+(\d+)\s+institutions embedded\s+\((\d+)-dim\)[\s\S]*?Accreditations:\s+(\d+)\s+accreditation records in `cf_accreditations` covering\s+(\d+)\s+distinct institutions[\s\S]*?Statutory Recognition & Scam Shield:\s+(\d+)\s+records in `cf_recognition_lists`\s+\((\d+)\s+fake universities and\s+(\d+)\s+unapproved institutes\)[\s\S]*?Primary Sources:\s+(\d+)\s+statutory sources/i,
        (mt) => ({
          ok:
            parseIntNum(mt[1]) === m.collegesNonFixture &&
            parseIntNum(mt[2]) === m.collegesTotal &&
            parseIntNum(mt[3]) === m.cutoffsTotal &&
            parseIntNum(mt[4]) === m.cutoffYears.length &&
            parseIntNum(mt[5]) === minYear &&
            parseIntNum(mt[6]) === maxYear &&
            parseIntNum(mt[7]) === m.cutoffsJosaaInstitutions &&
            parseIntNum(mt[8]) === m.cutoffsJosaaRows &&
            parseIntNum(mt[9]) === m.cutoffsMccInstitutions &&
            parseIntNum(mt[10]) === m.cutoffsMccRows &&
            parseIntNum(mt[11]) === m.cutoffsSampleRows &&
            parseIntNum(mt[12]) === m.programsTotal &&
            parseIntNum(mt[13]) === m.intakeTotal &&
            parseIntNum(mt[14]) === m.placementsDistinctColleges &&
            parseIntNum(mt[15]) === m.placementsRows &&
            parseIntNum(mt[16]) === m.rankingsDistinctColleges &&
            parseIntNum(mt[17]) === m.rankingsRows &&
            parseIntNum(mt[18]) === m.managementProfiles &&
            parseIntNum(mt[19]) === m.embeddingsCount &&
            parseIntNum(mt[20]) === m.embeddingDimension &&
            parseIntNum(mt[21]) === m.accreditationsTotal &&
            parseIntNum(mt[22]) === m.accreditationsDistinctColleges &&
            parseIntNum(mt[23]) === m.recognitionTotal &&
            parseIntNum(mt[24]) === (m.recognitionByType.fake_university || 0) &&
            parseIntNum(mt[25]) === (m.recognitionByType.unapproved_institute || 0) &&
            parseIntNum(mt[26]) === m.sourcesTotal,
          expected: `${m.collegesNonFixture}/${m.cutoffsTotal}/${m.programsTotal}/${m.placementsDistinctColleges}-${m.placementsRows}/${m.rankingsDistinctColleges}-${m.rankingsRows}/${m.embeddingsCount}-${m.embeddingDimension}/${m.accreditationsTotal}-${m.accreditationsDistinctColleges}/${m.recognitionTotal}/${m.sourcesTotal}`,
          actual: `${mt[1]}/${mt[3]}/${mt[12]}/${mt[14]}-${mt[15]}/${mt[16]}-${mt[17]}/${mt[19]}-${mt[20]}/${mt[21]}-${mt[22]}/${mt[23]}/${mt[26]}`,
        })
      );
    }

    if (file === 'docs/college-finder/PROMOTE.md') {
      const expectedPromoteMap: Record<string, number> = {
        cf_colleges: m.collegesNonFixture,
        cf_cutoffs: m.cutoffsTotal,
        cf_sources: m.sourcesTotal,
        cf_import_runs: m.importRunsTotal,
        cf_import_raw_files: m.importRawFilesTotal,
        cf_cutoff_model_params: m.cutoffModelParamsTotal,
        cf_programs: m.programsTotal,
        cf_program_intake_history: m.intakeTotal,
        cf_college_embeddings: m.embeddingsCount,
        cf_rankings: m.rankingsRows,
        cf_placements: m.placementsRows,
        cf_accreditations: m.accreditationsTotal,
        cf_recognition_lists: m.recognitionTotal,
        cf_management_profiles: m.managementProfiles,
        cf_fees: m.feesTotal,
        cf_fee_components: m.feeComponentsTotal,
        cf_official_links: m.officialLinksTotal,
        cf_campus_infrastructure: m.campusInfraTotal,
        cf_application_deadlines: m.deadlinesTotal,
      };
      for (const [tbl, dbVal] of Object.entries(expectedPromoteMap)) {
        const re = new RegExp(`SELECT\\s+'${tbl}'[^\\n]*,\\s*\\(\\s*SELECT\\s+count\\(\\*\\)[^\\n]*\\)[^,]*,\\s*(\\d+)`, 'i');
        assertMatch(file, `PROMOTE.md reconciliation expected count for ${tbl}`, content, re, (mt) => ({
          ok: parseIntNum(mt[1]) === dbVal,
          expected: String(dbVal),
          actual: mt[1],
        }));
      }
    }

    if (file === 'frontend/postbuild.js') {
      assertForbidden(
        file,
        'No premature Dataset cutoff temporalCoverage schema while cf_cutoffs=0 in prod',
        content,
        /"temporalCoverage":\s*"2022\/2026"/
      );
      assertMatch(
        file,
        'postbuild AISHE catalog count matches DB statutory collegesNonFixture',
        content,
        /\(([\d,]+)\s+AISHE-cataloged records\)/i,
        (mt) => ({
          ok: parseIntNum(mt[1]) === m.collegesNonFixture,
          expected: `${m.collegesNonFixture} AISHE-cataloged records`,
          actual: `${mt[1]} AISHE-cataloged records`,
        })
      );
    }

    if (file === 'frontend/src/pages/CollegesPage.tsx') {
      assertMatch(
        file,
        'CollegesPage engineering IIT/NIT count matches DB',
        content,
        /across\s+(\d+)\s+IITs,\s+(\d+)\s+NITs/,
        (mt) => ({
          ok:
            parseIntNum(mt[1]) === m.cutoffsJosaaGroups.iit &&
            parseIntNum(mt[2]) === m.cutoffsJosaaGroups.nit,
          expected: `${m.cutoffsJosaaGroups.iit} IITs, ${m.cutoffsJosaaGroups.nit} NITs`,
          actual: `${mt[1]} IITs, ${mt[2]} NITs`,
        })
      );
    }
  }

  return { checksRun, failures };
}

export async function runVerifyPublicClaims(
  fileOverrides: Record<string, string> = {},
): Promise<PublicClaimsReport> {
  const targetFiles = [
    'frontend/public/llms.txt',
    'frontend/public/llms-full.txt',
    'docs/college-finder/STATE.md',
    'docs/college-finder/MODELS.md',
    'docs/college-finder/AUDIT_V2.md',
    'docs/college-finder/PROMOTE.md',
    'frontend/postbuild.js',
    'frontend/src/pages/CollegesPage.tsx',
    'frontend/src/features/college-finder/pages/TransparencyPage.tsx',
    'frontend/src/features/college-finder/pages/PredictorMethodologyPage.tsx',
    'frontend/src/features/college-finder/pages/AdvisorChatPage.tsx',
    'frontend/src/features/college-finder/pages/CollegeComparePage.tsx',
    'frontend/src/features/college-finder/pages/CollegeDetailPage.tsx',
    'frontend/src/features/college-finder/pages/CollegeVerifyPage.tsx',
    'frontend/src/features/college-finder/pages/CounsellingHubPage.tsx',
    'frontend/src/features/college-finder/pages/CollegeProgrammaticListingPage.tsx',
    'frontend/src/features/college-finder/pages/ManagementProfileFitPage.tsx',
    'frontend/src/features/college-finder/utils/seoHelpers.ts',
    'frontend/src/features/college-finder/utils/seoMeta.ts',
    'backend/auth-service/src/services/college-finder/cfAgentV2.service.ts',
    'backend/auth-service/src/services/college-finder/cfChat.service.ts',
    'backend/auth-service/src/services/college-finder/cfClaimGroundingValidator.ts',
    'backend/auth-service/src/services/college-finder/cfFreshnessMonitorService.ts',
  ];

  const filesContent: Record<string, string> = {};
  for (const rel of targetFiles) {
    const abs = fileOverrides[rel] ? path.resolve(fileOverrides[rel]) : path.resolve(repoRoot, rel);
    filesContent[rel] = fs.readFileSync(abs, 'utf8');
  }

  const metrics = await fetchDbClaimMetrics();
  const { checksRun, failures } = validatePublicContentAgainstDb(filesContent, metrics);
  return { metrics, checksRun, failures };
}
