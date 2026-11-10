/**
 * College Finder — API Controller (Phase 3 Hardened)
 *
 * Implements high-performance, parameterized API endpoints for:
 *   • Fast typeahead autocomplete via pg_trgm with LIKE escaping
 *   • Faceted search across 71,024 institutions and 17 NIRF disciplines
 *   • Filter aggregations & facet metadata with bounded in-memory cache
 *   • Full college profiles with all discipline rankings & placement records
 *   • Multi-college side-by-side comparison matrix with provenance contract
 *   • Authenticated student shortlists & bookmarks (tenant isolated)
 *   • Admin CRUD & change log audit trails (immutable aishe_code)
 *
 * All raw SQL goes strictly through selectRows / execStatement (Override O-8).
 */

import { Request, Response } from 'express';
import slugify from 'slugify';
import { sequelize } from '../../config/database';
import { selectRows, execStatement } from '../../models/college-finder/db-helpers';
import { normalizeName } from '../../models/college-finder/normalizeName';
import { normalizeStateName } from '../../models/college-finder/constants';
import { AuthRequest } from '../../middleware/auth.middleware';
import { logger } from '../../utils/logger';
import {
  isCollegeIndexable,
  buildSitemapIndexXml,
  buildUrlsetXml,
  slugifyState,
  SitemapUrlEntry,
  MAX_SITEMAP_CHUNK_SIZE,
  DEFAULT_COMPLETENESS_INDEX_THRESHOLD,
  DEFAULT_SITE_BASE_URL,
} from '../../models/college-finder/seoHelpers';
import { INDIAN_STATES_UTS } from '../../models/college-finder/constants';

// ── In-Memory Bounded Cache for Facets (1-Hour TTL) ───────────────────────────
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}
let filterOptionsCache: CacheEntry<any> | null = null;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1-hour TTL (Prompt 4)

export function invalidateFacetCache() {
  filterOptionsCache = null;
}

// UUID validation regex
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Helper to escape special LIKE wildcards (% and _)
export function escapeLikePattern(str: string): string {
  return str.replace(/[%_\\]/g, '\\$&');
}

// ── 1. Typeahead Autocomplete / Suggest ───────────────────────────────────────

/**
 * GET /api/v1/cf/search/suggest?q=...&limit=...
 * Rapid typeahead autocomplete using trigram index idx_cf_colleges_name_trgm.
 * Includes district, state, and institution_category for disambiguation.
 */
export async function suggestColleges(req: Request, res: Response) {
  try {
    res.setHeader?.('Cache-Control', 'public, max-age=60');

    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!rawQ || rawQ.length < 2) {
      return res.json({ success: true, data: { suggestions: [] } });
    }

    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit as string, 10) || 8));
    const normQ = normalizeName(rawQ);
    const escapedNormQ = escapeLikePattern(normQ);

    const sql = `
      SELECT
        c.id,
        c.aishe_code AS "aisheCode",
        c.slug,
        c.name,
        c.city,
        c.district,
        c.state,
        c.institution_category AS "institutionCategory",
        c.latest_nirf_rank AS "latestNirfRank",
        c.latest_nirf_band AS "latestNirfBand",
        c.latest_nirf_year AS "latestNirfYear",
        c.is_nirf_ranked AS "isNirfRanked",
        c.streams,
        c.data_completeness_score AS "dataCompletenessScore"
      FROM cf_colleges c
      WHERE c.status = 'active'
        AND (
          c.name_normalized LIKE :prefixQ
          OR c.name_normalized LIKE :containsQ
          OR similarity(c.name_normalized, :normQ) >= 0.30
        )
      ORDER BY
        (c.name_normalized LIKE :prefixQ) DESC,
        (c.name_normalized LIKE :wordStartQ) DESC,
        similarity(c.name_normalized, :normQ) DESC,
        (c.latest_nirf_rank IS NOT NULL) DESC,
        c.latest_nirf_rank ASC NULLS LAST,
        c.data_completeness_score DESC
      LIMIT :limit;
    `;

    const suggestions = await selectRows(sequelize, sql, {
      normQ,
      prefixQ: `${escapedNormQ}%`,
      containsQ: `%${escapedNormQ}%`,
      wordStartQ: `% ${escapedNormQ}%`,
      limit,
    });

    return res.json({
      success: true,
      data: {
        query: rawQ,
        normalizedQuery: normQ,
        suggestions,
        items: suggestions,
      },
    });
  } catch (error: any) {
    logger.error('Error in suggestColleges:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve suggestions' });
  }
}

// ── 2. Faceted Search ────────────────────────────────────────────────────────

/**
 * GET /api/v1/cf/colleges
 * Full faceted search across institutions with multi-category filters and sorting.
 * Excludes status = 'hidden'. Whitelists public fields.
 */
export async function searchColleges(req: Request, res: Response) {
  try {
    const {
      q,
      state,
      city,
      district,
      category,
      type,
      stream,
      nirf_ranked,
      nirfRankedOnly,
      aicte_approved,
      aicteApproved,
      min_rank,
      max_rank,
      nirf_category,
      min_completeness,
      minCompleteness,
      sort = 'nirf',
      page = '1',
      limit = '20',
      management,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(30, Math.max(1, parseInt(limit as string, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const whereConditions: string[] = ["c.status = 'active'"];
    const replacements: Record<string, any> = {
      limit: limitNum,
      offset,
    };

    // Keyword Search with escaping
    if (typeof q === 'string' && q.trim().length > 0) {
      const normQ = normalizeName(q.trim());
      const escapedNormQ = escapeLikePattern(normQ);
      const rawEscaped = escapeLikePattern(q.trim());

      replacements.normQ = normQ;
      replacements.prefixQ = `${escapedNormQ}%`;
      replacements.containsQ = `%${escapedNormQ}%`;
      replacements.rawAisheLike = `%${rawEscaped}%`;

      whereConditions.push(`(
        c.name_normalized LIKE :prefixQ
        OR c.name_normalized LIKE :containsQ
        OR similarity(c.name_normalized, :normQ) >= 0.25
        OR c.aishe_code ILIKE :rawAisheLike
      )`);
    }

    // State filter (canonical normalization)
    if (typeof state === 'string' && state.trim().length > 0) {
      const canonState = normalizeStateName(state.trim());
      if (canonState) {
        replacements.state = canonState;
        whereConditions.push('c.state = :state');
      }
    }

    // City filter
    if (typeof city === 'string' && city.trim().length > 0) {
      replacements.city = `%${escapeLikePattern(city.trim().toLowerCase())}%`;
      whereConditions.push('LOWER(c.city) LIKE :city');
    }

    // District filter
    if (typeof district === 'string' && district.trim().length > 0) {
      replacements.district = `%${escapeLikePattern(district.trim().toLowerCase())}%`;
      whereConditions.push('LOWER(c.district) LIKE :district');
    }

    // Institution category / type (college | university | standalone)
    const institutionCategory = (category || type) as string | undefined;
    if (typeof institutionCategory === 'string' && institutionCategory.trim().length > 0) {
      replacements.category = institutionCategory.trim().toLowerCase();
      whereConditions.push('c.institution_category = :category');
    }

    // Management filter
    if (typeof management === 'string' && management.trim().length > 0) {
      replacements.management = management.trim().toLowerCase();
      whereConditions.push('LOWER(c.management) = :management');
    }

    // Stream filter (array check)
    if (typeof stream === 'string' && stream.trim().length > 0) {
      const streamList = stream.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (streamList.length > 0) {
        replacements.streamList = streamList;
        whereConditions.push('c.streams && ARRAY[:streamList]::text[]');
      }
    }

    // NIRF ranked filter
    const nirfRankedVal = nirfRankedOnly ?? nirf_ranked;
    if (nirfRankedVal === 'true' || nirfRankedVal === '1') {
      whereConditions.push('(c.is_nirf_ranked = true OR c.latest_nirf_rank IS NOT NULL)');
    } else if (nirfRankedVal === 'false' || nirfRankedVal === '0') {
      whereConditions.push('(c.is_nirf_ranked = false OR c.is_nirf_ranked IS NULL)');
    }

    // AICTE approved filter
    const aicteApprovedVal = aicteApproved ?? aicte_approved;
    if (aicteApprovedVal === 'true' || aicteApprovedVal === '1') {
      whereConditions.push('c.aicte_approved = true');
    } else if (aicteApprovedVal === 'false' || aicteApprovedVal === '0') {
      whereConditions.push('(c.aicte_approved = false OR c.aicte_approved IS NULL)');
    }

    // Phase 7: NAAC Accredited Only filter
    const naacVal = req.query.naacAccreditedOnly ?? req.query.naac_accredited;
    if (naacVal === 'true' || naacVal === '1') {
      whereConditions.push(`EXISTS (
        SELECT 1 FROM cf_accreditations a
        WHERE a.college_id = c.id
          AND a.body = 'NAAC'
          AND a.status = 'accredited'
          AND (a.valid_to IS NULL OR a.valid_to >= CURRENT_DATE)
      )`);
    }

    // Phase 7: NBA Accredited Only filter
    const nbaVal = req.query.nbaAccreditedOnly ?? req.query.nba_accredited;
    if (nbaVal === 'true' || nbaVal === '1') {
      whereConditions.push(`EXISTS (
        SELECT 1 FROM cf_accreditations a
        WHERE a.college_id = c.id
          AND a.body = 'NBA'
          AND a.status = 'accredited'
          AND (a.valid_to IS NULL OR a.valid_to >= CURRENT_DATE)
      )`);
    }

    // NIRF rank range
    if (min_rank && !isNaN(Number(min_rank))) {
      replacements.minRank = Number(min_rank);
      whereConditions.push('c.latest_nirf_rank >= :minRank');
    }
    if (max_rank && !isNaN(Number(max_rank))) {
      replacements.maxRank = Number(max_rank);
      whereConditions.push('c.latest_nirf_rank <= :maxRank');
    }

    // NIRF specific category ranking filter
    if (typeof nirf_category === 'string' && nirf_category.trim().length > 0) {
      replacements.nirfCategory = nirf_category.trim().toLowerCase();
      whereConditions.push(`EXISTS (
        SELECT 1 FROM cf_rankings r
        WHERE r.college_id = c.id
          AND r.ranking_body = 'NIRF'
          AND LOWER(r.category) = :nirfCategory
      )`);
    }

    // Phase 6: Branch / Specialisation filter (Offers facet)
    const { branch, offer } = req.query;
    const branchVal = (branch || offer) as string | undefined;
    if (typeof branchVal === 'string' && branchVal.trim().length > 0) {
      const bKey = branchVal.trim().toLowerCase();
      const offerPatterns: Record<string, string[]> = {
        ai_ml: ['%artificial intelligence%', '%machine learning%', '%ai%', '%aiml%'],
        data_science: ['%data science%', '%big data%'],
        cyber_security: ['%cyber%', '%information security%'],
        aerospace: ['%aerospace%', '%aeronautical%'],
        robotics: ['%robotics%', '%automation%'],
        iot: ['%internet of things%', '%iot%'],
        biotech: ['%biotechnology%', '%bioinformatics%'],
      };
      const patterns = offerPatterns[bKey] || [`%${escapeLikePattern(bKey)}%`];
      const pClauses = patterns.map((_, i) => `(p.program_name ILIKE :ob_${i} OR p.canonical_name ILIKE :ob_${i})`).join(' OR ');
      patterns.forEach((pat, i) => {
        replacements[`ob_${i}`] = pat;
      });
      whereConditions.push(`EXISTS (
        SELECT 1 FROM cf_programs p
        WHERE p.college_id = c.id
          AND p.status != 'closed'
          AND (${pClauses})
      )`);
    }

    // Minimum completeness score
    const minCompVal = minCompleteness ?? min_completeness;
    if (minCompVal && !isNaN(Number(minCompVal))) {
      replacements.minCompleteness = Number(minCompVal);
      whereConditions.push('c.data_completeness_score >= :minCompleteness');
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Stable sorting logic (id as final tiebreaker)
    let orderBy = 'c.latest_nirf_rank ASC NULLS LAST, c.data_completeness_score DESC, c.name ASC, c.id ASC';
    if (sort === 'completeness') {
      orderBy = 'c.data_completeness_score DESC, c.latest_nirf_rank ASC NULLS LAST, c.id ASC';
    } else if (sort === 'name' || sort === 'name_asc') {
      orderBy = 'c.name ASC, c.id ASC';
    } else if (sort === 'name_desc') {
      orderBy = 'c.name DESC, c.id ASC';
    } else if (sort === 'nirf_rank' || sort === 'nirf') {
      orderBy = 'c.latest_nirf_rank ASC NULLS LAST, c.data_completeness_score DESC, c.name ASC, c.id ASC';
    } else if (sort === 'relevance' && replacements.normQ) {
      orderBy = `
        (c.name_normalized LIKE :prefixQ) DESC,
        similarity(c.name_normalized, :normQ) DESC,
        c.latest_nirf_rank ASC NULLS LAST,
        c.id ASC
      `;
    }

    // Count total rows
    const countSql = `SELECT count(*)::int AS total FROM cf_colleges c ${whereClause};`;
    const countRows = await selectRows<{ total: number }>(sequelize, countSql, replacements);
    const total = countRows[0]?.total ?? 0;

    // Fetch paginated rows with whitelisted fields and data quality indicators
    const dataSql = `
      SELECT
        c.id,
        c.aishe_code AS "aisheCode",
        c.slug,
        c.name,
        c.city,
        c.district,
        c.state,
        c.institution_category AS "institutionCategory",
        c.college_type AS "collegeType",
        c.management,
        c.year_established AS "yearEstablished",
        c.streams,
        c.streams_source AS "streamsSource",
        c.latest_nirf_rank AS "latestNirfRank",
        c.latest_nirf_band AS "latestNirfBand",
        c.latest_nirf_year AS "latestNirfYear",
        c.is_nirf_ranked AS "isNirfRanked",
        c.aicte_approved AS "aicteApproved",
        c.data_completeness_score AS "dataCompletenessScore",
        EXISTS (SELECT 1 FROM cf_fees f WHERE f.college_id = c.id) AS "hasFees",
        EXISTS (SELECT 1 FROM cf_placements p WHERE p.college_id = c.id) AS "hasPlacements",
        EXISTS (SELECT 1 FROM cf_cutoffs cut WHERE cut.college_id = c.id) AS "hasCutoffs",
        EXISTS (SELECT 1 FROM cf_accreditations a WHERE a.college_id = c.id AND a.body = 'NAAC' AND a.status = 'accredited' AND (a.valid_to IS NULL OR a.valid_to >= CURRENT_DATE)) AS "hasNaac",
        EXISTS (SELECT 1 FROM cf_accreditations a WHERE a.college_id = c.id AND a.body = 'NBA' AND a.status = 'accredited' AND (a.valid_to IS NULL OR a.valid_to >= CURRENT_DATE)) AS "hasNba"
      FROM cf_colleges c
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT :limit OFFSET :offset;
    `;

    const rawColleges = await selectRows<any>(sequelize, dataSql, replacements);

    const items = rawColleges.map((c: any) => ({
      id: c.id,
      aisheCode: c.aisheCode,
      slug: c.slug,
      name: c.name,
      city: c.city,
      district: c.district,
      state: c.state,
      institutionCategory: c.institutionCategory,
      type: c.institutionCategory,
      collegeType: c.collegeType,
      management: c.management,
      yearEstablished: c.yearEstablished,
      streams: c.streams,
      latestNirfRank: c.latestNirfRank,
      latestNirfBand: c.latestNirfBand,
      latestNirfYear: c.latestNirfYear,
      isNirfRanked: c.isNirfRanked,
      aicteApproved: c.aicteApproved,
      data_quality: {
        completeness_score: c.dataCompletenessScore,
        has_fees: Boolean(c.hasFees),
        has_placements: Boolean(c.hasPlacements),
        has_cutoffs: Boolean(c.hasCutoffs),
        has_naac: Boolean(c.hasNaac),
        has_nba: Boolean(c.hasNba),
        streams_source: c.streamsSource || null,
      },
      dataCompletenessScore: c.dataCompletenessScore,
    }));

    return res.json({
      success: true,
      data: {
        items,
        colleges: items,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
        appliedFilters: {
          q: q || null,
          state: replacements.state || null,
          city: city || null,
          district: district || null,
          category: institutionCategory || null,
          type: institutionCategory || null,
          stream: stream || null,
          nirf_ranked: nirfRankedVal || null,
          aicte_approved: aicteApprovedVal || null,
          nirf_category: nirf_category || null,
          sort,
        },
      },
    });
  } catch (error: any) {
    logger.error('Error in searchColleges:', error);
    return res.status(500).json({ success: false, message: 'Failed to search colleges' });
  }
}

// ── 3. Filter Options & Facet Aggregations ────────────────────────────────────

/**
 * GET /api/v1/cf/colleges/filters
 * Aggregated choices for states, categories, streams, and NIRF disciplines.
 */
export async function getFilterOptions(req: Request, res: Response) {
  try {
    res.setHeader?.('Cache-Control', 'public, max-age=60');

    const now = Date.now();
    if (filterOptionsCache && filterOptionsCache.expiresAt > now) {
      return res.json({ success: true, data: filterOptionsCache.data });
    }

    // 1. States with count
    const statesSql = `
      SELECT state, count(*)::int AS count
      FROM cf_colleges
      WHERE status = 'active'
      GROUP BY state
      ORDER BY state ASC;
    `;
    const states = await selectRows(sequelize, statesSql);

    // 2. Categories with count
    const categoriesSql = `
      SELECT institution_category AS category, count(*)::int AS count
      FROM cf_colleges
      WHERE status = 'active'
      GROUP BY institution_category
      ORDER BY count DESC;
    `;
    const categories = await selectRows(sequelize, categoriesSql);

    // 3. Streams with count
    const streamsSql = `
      SELECT unnest(streams) AS stream, count(*)::int AS count
      FROM cf_colleges
      WHERE status = 'active'
      GROUP BY stream
      ORDER BY count DESC;
    `;
    const streams = await selectRows(sequelize, streamsSql);

    // 4. NIRF Disciplines with count
    const nirfDisciplinesSql = `
      SELECT DISTINCT category, count(*)::int AS count
      FROM cf_rankings
      WHERE ranking_body = 'NIRF'
      GROUP BY category
      ORDER BY count DESC;
    `;
    const nirfDisciplines = await selectRows(sequelize, nirfDisciplinesSql);

    // 5. Management types with count
    const managementSql = `
      SELECT COALESCE(management, 'Unknown') AS management, count(*)::int AS count
      FROM cf_colleges
      WHERE status = 'active' AND management IS NOT NULL AND management != ''
      GROUP BY management
      ORDER BY count DESC;
    `;
    const managementList = await selectRows(sequelize, managementSql);

    // 6. Total counts
    const totalsSql = `
      SELECT
        count(*)::int AS "totalInstitutions",
        count(CASE WHEN is_nirf_ranked = true OR latest_nirf_rank IS NOT NULL THEN 1 END)::int AS "nirfRankedCount"
      FROM cf_colleges
      WHERE status = 'active';
    `;
    const totalsRows = await selectRows<{ totalInstitutions: number; nirfRankedCount: number }>(sequelize, totalsSql);

    const data = {
      totals: totalsRows[0] || { totalInstitutions: 0, nirfRankedCount: 0 },
      states,
      categories,
      type: categories, // Prompt 4 alias
      streams,
      management: managementList,
      nirfDisciplines,
    };

    filterOptionsCache = {
      data,
      expiresAt: now + CACHE_TTL_MS,
    };

    return res.json({ success: true, data });
  } catch (error: any) {
    logger.error('Error in getFilterOptions:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve filter options' });
  }
}

export const getFacets = getFilterOptions;

// ── 4. College Detail Profile ────────────────────────────────────────────────

/**
 * GET /api/v1/cf/colleges/:slugOrId (or /:slug)
 * Returns full college details with provenance metadata on fees, placements, cutoffs, and rankings.
 * Excludes hidden colleges (returns 404).
 */
export async function getCollegeDetail(req: Request, res: Response) {
  try {
    res.setHeader?.('Cache-Control', 'public, max-age=60');

    const rawSlugOrId = req.params.slugOrId || req.params.slug;
    const slugOrId = rawSlugOrId ? String(rawSlugOrId).trim() : '';
    if (!slugOrId) {
      return res.status(400).json({ success: false, message: 'College identifier is required' });
    }

    const isUuid = UUID_REGEX.test(slugOrId);
    const lookupClause = isUuid ? 'c.id = :id' : '(c.slug = :slug OR UPPER(c.aishe_code) = UPPER(:rawCode))';
    const replacements: Record<string, any> = isUuid
      ? { id: slugOrId }
      : { slug: slugOrId.toLowerCase(), rawCode: slugOrId.trim() };

    const collegeSql = `
      SELECT
        c.id,
        c.aishe_code AS "aisheCode",
        c.slug,
        c.name,
        c.state,
        c.district,
        c.city,
        c.pincode,
        c.latitude,
        c.longitude,
        c.website_url AS "websiteUrl",
        c.year_established AS "yearEstablished",
        c.college_type AS "collegeType",
        c.management,
        c.institution_category AS "institutionCategory",
        c.streams,
        c.latest_nirf_rank AS "latestNirfRank",
        c.latest_nirf_band AS "latestNirfBand",
        c.latest_nirf_year AS "latestNirfYear",
        c.is_nirf_ranked AS "isNirfRanked",
        c.aicte_approved AS "aicteApproved",
        c.aicte_approval_year AS "aicteApprovalYear",
        c.data_completeness_score AS "dataCompletenessScore"
      FROM cf_colleges c
      WHERE (${lookupClause}) AND c.status = 'active'
      LIMIT 1;
    `;

    const colleges = await selectRows<any>(sequelize, collegeSql, replacements);
    if (colleges.length === 0) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    const college = colleges[0];
    const collegeId = college.id;

    // Fetch related tables with full provenance { value, academic_year/year, source_name, source_url, verified_status }
    const [rankings, placements, programs, fees, cutoffs, accreditations] = await Promise.all([
      // Rankings across all disciplines and years
      selectRows(
        sequelize,
        `SELECT
           r.id,
           COALESCE(r.rank::text, r.rank_band) AS "value",
           r.year,
           r.ranking_body AS "rankingBody",
           r.category,
           r.rank,
           r.rank_band,
           r.score,
           COALESCE(s.source_name, r.ranking_body, 'NIRF') AS "source_name",
           s.source_url AS "source_url",
           r.verified_status AS "verified_status"
         FROM cf_rankings r
         LEFT JOIN cf_sources s ON s.id = r.source_id
         WHERE r.college_id = :collegeId
         ORDER BY r.year DESC, r.rank ASC NULLS LAST;`,
        { collegeId },
      ),

      // Placements
      selectRows(
        sequelize,
        `SELECT
           p.id,
           p.median_package_inr AS "value",
           p.academic_year AS "academicYear",
           p.median_package_inr AS "medianPackageInr",
           p.average_package_inr AS "averagePackageInr",
           p.highest_package_inr AS "highestPackageInr",
           p.students_placed AS "studentsPlaced",
           p.students_graduated AS "studentsGraduated",
           p.placement_rate_pct AS "placementRate",
           COALESCE(s.source_name, 'Institutional Placement Report') AS "source_name",
           s.source_url AS "source_url",
           p.verified_status AS "verified_status"
         FROM cf_placements p
         LEFT JOIN cf_sources s ON s.id = p.source_id
         WHERE p.college_id = :collegeId
         ORDER BY p.academic_year DESC;`,
        { collegeId },
      ),

      // Programs (Phase 6: Rich AICTE / JoSAA Programmes & Seat Matrix with History)
      selectRows(
        sequelize,
        `SELECT
           p.id,
           p.program_name AS "name",
           p.canonical_name AS "canonicalName",
           p.degree_level AS "degreeLevel",
           p.stream,
           p.specialization,
           p.duration_years AS "durationYears",
           p.intake,
           p.intake_current AS "intakeCurrent",
           p.intake_previous AS "intakePrevious",
           p.affiliating_body AS "affiliatingBody",
           p.status,
           p.flags,
           p.academic_year AS "academicYear",
           p.verified_status AS "verifiedStatus",
           p.entrance_exams AS "entranceExams",
           (
             SELECT json_agg(json_build_object(
               'academicYear', h.academic_year,
               'intake', h.intake,
               'intakePrevious', h.intake_previous,
               'status', h.status,
               'flags', h.flags
             ) ORDER BY h.academic_year DESC)
             FROM cf_program_intake_history h
             WHERE h.program_id = p.id
           ) AS "intakeHistory"
         FROM cf_programs p
         WHERE p.college_id = :collegeId
         ORDER BY p.degree_level ASC, p.program_name ASC;`,
        { collegeId },
      ),

      // Fees
      selectRows(
        sequelize,
        `SELECT
           f.id,
           f.amount_inr AS "value",
           f.academic_year AS "academicYear",
           f.fee_type AS "feeType",
           f.student_category AS "studentCategory",
           f.amount_inr AS "amountInr",
           COALESCE(s.source_name, 'Fee Structure Document') AS "source_name",
           s.source_url AS "source_url",
           f.verified_status AS "verified_status"
         FROM cf_fees f
         LEFT JOIN cf_sources s ON s.id = f.source_id
         WHERE f.college_id = :collegeId
         ORDER BY f.academic_year DESC;`,
        { collegeId },
      ),

      // Cutoffs
      selectRows(
        sequelize,
        `SELECT
           ct.id,
           ct.closing_rank AS "value",
           ct.year::text AS "academicYear",
           ct.program_name_raw AS "programName",
           ct.exam,
           ct.counselling_body AS "counsellingBody",
           ct.year,
           ct.round,
           ct.quota,
           ct.seat_category AS "seatCategory",
           ct.opening_rank AS "openingRank",
           ct.closing_rank AS "closingRank",
           COALESCE(s.source_name, 'Counselling Authority Report') AS "source_name",
           s.source_url AS "source_url",
           ct.verified_status AS "verified_status"
         FROM cf_cutoffs ct
         LEFT JOIN cf_sources s ON s.id = ct.source_id
         WHERE ct.college_id = :collegeId
         ORDER BY ct.year DESC, ct.exam ASC;`,
        { collegeId },
      ),

      // Phase 7: Accreditations
      selectRows(
        sequelize,
        `SELECT
           a.id,
           a.program_id AS "programId",
           a.body,
           a.framework,
           a.grade,
           a.cgpa,
           a.status,
           a.mbgl_level AS "mbglLevel",
           a.cycle,
           a.valid_from AS "validFrom",
           a.valid_to AS "validTo",
           a.source_ref AS "sourceRef",
           a.method,
           a.confidence,
           a.verified_status AS "verifiedStatus",
           a.retrieved_at AS "retrievedAt",
           p.program_name AS "programName"
         FROM cf_accreditations a
         LEFT JOIN cf_programs p ON p.id = a.program_id
         WHERE a.college_id = :collegeId
         ORDER BY a.body ASC, a.valid_to DESC NULLS LAST;`,
        { collegeId },
      ),
    ]);

    const formattedRankings = rankings.map((r: any) => ({
      id: r.id,
      value: r.value,
      year: r.year,
      rankingBody: r.rankingBody,
      category: r.category,
      rank: r.rank !== null && r.rank !== undefined ? Number(r.rank) : null,
      rankNumeric: r.rank !== null && r.rank !== undefined ? Number(r.rank) : null,
      rank_band: r.rank_band !== null && r.rank_band !== undefined ? String(r.rank_band) : null,
      rankBand: r.rank_band !== null && r.rank_band !== undefined ? String(r.rank_band) : null,
      score: r.score !== null && r.score !== undefined ? Number(r.score) : null,
      source_name: r.source_name,
      source_url: r.source_url,
      verified_status: r.verified_status,
    }));

    return res.json({
      success: true,
      data: {
        college: {
          ...college,
          rankings: formattedRankings,
          placements,
          programs,
          fees,
          cutoffs,
          accreditations,
        },
      },
    });
  } catch (error: any) {
    logger.error('Error in getCollegeDetail:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve college details' });
  }
}

// ── 5. Multi-College Comparison Engine ───────────────────────────────────────

/**
 * GET or POST /api/v1/cf/colleges/compare
 * Compares 2 to 4 colleges side-by-side across all ranks, placement stats, and streams.
 * Includes provenance for rankings and placements. Missing data = null, never 0.
 */
export async function compareColleges(req: Request, res: Response) {
  try {
    let idsInput: string[] = [];

    if (req.method === 'POST') {
      idsInput = Array.isArray(req.body?.ids)
        ? req.body.ids
        : Array.isArray(req.body?.slugs)
        ? req.body.slugs
        : [];
    } else {
      const qIds = req.query.ids || req.query.slugs;
      if (typeof qIds === 'string') {
        idsInput = qIds.split(',').map((id) => id.trim()).filter(Boolean);
      }
    }

    if (idsInput.length < 2 || idsInput.length > 4) {
      return res.status(400).json({
        success: false,
        message: 'Comparison requires between 2 and 4 college identifiers',
      });
    }

    const upperIds = idsInput.map((id) => id.toUpperCase());
    const lowerIds = idsInput.map((id) => id.toLowerCase());

    // Resolve colleges (excluding status = 'hidden')
    const collegesSql = `
      SELECT
        c.id,
        c.aishe_code AS "aisheCode",
        c.slug,
        c.name,
        c.state,
        c.district,
        c.city,
        c.year_established AS "yearEstablished",
        c.college_type AS "collegeType",
        c.management,
        c.institution_category AS "institutionCategory",
        c.streams,
        c.latest_nirf_rank AS "latestNirfRank",
        c.latest_nirf_band AS "latestNirfBand",
        c.latest_nirf_year AS "latestNirfYear",
        c.is_nirf_ranked AS "isNirfRanked",
        c.aicte_approved AS "aicteApproved",
        c.data_completeness_score AS "dataCompletenessScore"
      FROM cf_colleges c
      WHERE c.status = 'active'
        AND (
          c.id::text IN (:idsInput)
          OR c.slug IN (:lowerIds)
          OR UPPER(c.aishe_code) IN (:upperIds)
        );
    `;

    const colleges = await selectRows<any>(sequelize, collegesSql, { idsInput, lowerIds, upperIds });

    if (colleges.length < 2) {
      return res.status(404).json({
        success: false,
        message: 'Could not resolve at least 2 active matching colleges for comparison',
        found: colleges.length,
      });
    }

    const collegeIds = colleges.map((c) => c.id);

    // Fetch all rankings with provenance
    const rankings = await selectRows<any>(
      sequelize,
      `SELECT
         r.college_id AS "collegeId",
         COALESCE(r.rank::text, r.rank_band) AS "value",
         r.ranking_body AS "rankingBody",
         r.year AS "year",
         r.category,
         r.rank,
         r.rank_band,
         r.score,
         COALESCE(s.source_name, r.ranking_body, 'NIRF') AS "source_name",
         s.source_url AS "source_url",
         r.verified_status AS "verified_status"
       FROM cf_rankings r
       LEFT JOIN cf_sources s ON s.id = r.source_id
       WHERE r.college_id::text IN (:collegeIds)
       ORDER BY r.year DESC, r.rank ASC NULLS LAST;`,
      { collegeIds },
    );

    // Fetch placements with provenance
    const placements = await selectRows<any>(
      sequelize,
      `SELECT
         p.college_id AS "collegeId",
         p.median_package_inr AS "value",
         p.academic_year AS "academic_year",
         p.median_package_inr AS "medianPackageInr",
         p.average_package_inr AS "averagePackageInr",
         p.highest_package_inr AS "highestPackageInr",
         p.students_placed AS "studentsPlaced",
         p.students_graduated AS "studentsGraduated",
         p.placement_rate_pct AS "placementRate",
         COALESCE(s.source_name, 'Institutional Placement Report') AS "source_name",
         s.source_url AS "source_url",
         p.verified_status AS "verified_status"
       FROM cf_placements p
       LEFT JOIN cf_sources s ON s.id = p.source_id
       WHERE p.college_id::text IN (:collegeIds)
       ORDER BY p.academic_year DESC;`,
      { collegeIds },
    );

    // Assemble Rankings Matrix with full provenance
    const allCategories = Array.from(new Set(rankings.map((r) => r.category))).sort();
    const rankingsMatrix: Record<string, Record<string, any>> = {};

    for (const cat of allCategories) {
      rankingsMatrix[cat] = {};
      for (const col of colleges) {
        const found = rankings.find((r) => r.collegeId === col.id && r.category === cat);
        rankingsMatrix[cat][col.id] = found
          ? {
              value: found.value,
              year: found.year,
              category: found.category,
              rank: found.rank !== null && found.rank !== undefined ? Number(found.rank) : null,
              rank_band: found.rank_band !== null && found.rank_band !== undefined ? String(found.rank_band) : null,
              score: found.score !== null && found.score !== undefined ? Number(found.score) : null,
              source_name: found.source_name,
              source_url: found.source_url,
              verified_status: found.verified_status,
            }
          : null;
      }
    }

    // Fetch Accreditations for compared colleges
    const accreditationsRows = await selectRows<any>(
      sequelize,
      `SELECT
         a.id,
         a.college_id AS "collegeId",
         a.body,
         a.framework,
         a.grade,
         a.cgpa,
         a.status,
         a.mbgl_level AS "mbglLevel",
         a.cycle,
         a.valid_to AS "validTo",
         a.source_ref AS "sourceRef"
       FROM cf_accreditations a
       WHERE a.college_id::text IN (:collegeIds)
       ORDER BY a.valid_to DESC NULLS LAST;`,
      { collegeIds },
    );

    const accreditationsComparison: Record<string, any> = {};
    for (const col of colleges) {
      const colAccreds = accreditationsRows.filter((a) => a.collegeId === col.id);
      const naac = colAccreds.find((a) => a.body === 'NAAC') || null;
      const isNaacExpired = naac?.validTo ? new Date(naac.validTo).getTime() < Date.now() : false;
      const nbaProgs = colAccreds.filter((a) => a.body === 'NBA');
      const statutory = colAccreds.filter((a) => ['NMC', 'DCI', 'BCI', 'PCI', 'COA', 'INC'].includes(a.body));

      accreditationsComparison[col.id] = {
        naac: naac ? {
          framework: naac.framework,
          grade: naac.grade,
          cgpa: naac.cgpa,
          mbglLevel: naac.mbglLevel,
          status: isNaacExpired ? 'Validity expired' : 'Accredited',
          isExpired: isNaacExpired,
          validTo: naac.validTo,
        } : null,
        nba: {
          accreditedProgramsCount: nbaProgs.length,
          hasTier1: nbaProgs.some((p) => p.grade === 'Tier-I'),
          washingtonAccordEligible: nbaProgs.some((p) => p.grade === 'Tier-I'),
        },
        statutory: statutory.map((s) => ({ body: s.body, grade: s.grade, validTo: s.validTo })),
      };
    }

    // Assemble Placements Comparison with full provenance
    const placementsComparison: Record<string, any> = {};
    for (const col of colleges) {
      const colPlacements = placements.filter((p) => p.collegeId === col.id);
      const latest = colPlacements[0] || null;
      placementsComparison[col.id] = latest
        ? {
            value: latest.value,
            academic_year: latest.academic_year,
            medianPackageInr: latest.medianPackageInr,
            averagePackageInr: latest.averagePackageInr,
            highestPackageInr: latest.highestPackageInr,
            studentsPlaced: latest.studentsPlaced,
            studentsGraduated: latest.studentsGraduated,
            placementRate: latest.placementRate,
            source_name: latest.source_name,
            source_url: latest.source_url,
            verified_status: latest.verified_status,
          }
        : null;
    }

    return res.json({
      success: true,
      data: {
        colleges,
        matrix: {
          rankings: rankingsMatrix,
          placements: placementsComparison,
          accreditations: accreditationsComparison,
        },
      },
    });
  } catch (error: any) {
    logger.error('Error in compareColleges:', error);
    return res.status(500).json({ success: false, message: 'Failed to compare colleges' });
  }
}

// ── 6. Authenticated Student Shortlists ──────────────────────────────────────

/**
 * GET /api/v1/cf/shortlists
 * Returns user's bookmarked colleges. Tenant isolated (User A cannot access User B).
 * Excludes hidden colleges.
 */
export async function getUserShortlists(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const sql = `
      SELECT
        s.id AS "shortlistId",
        s.note,
        s.created_at AS "savedAt",
        c.id AS "collegeId",
        c.aishe_code AS "aisheCode",
        c.slug,
        c.name,
        c.city,
        c.district,
        c.state,
        c.institution_category AS "institutionCategory",
        c.latest_nirf_rank AS "latestNirfRank",
        c.latest_nirf_year AS "latestNirfYear",
        c.is_nirf_ranked AS "isNirfRanked",
        c.data_completeness_score AS "dataCompletenessScore"
      FROM cf_user_shortlists s
      JOIN cf_colleges c ON c.id = s.college_id
      WHERE s.user_id = :userId::uuid AND c.status = 'active'
      ORDER BY s.created_at DESC;
    `;

    const shortlists = await selectRows(sequelize, sql, { userId });

    return res.json({
      success: true,
      data: { shortlists },
    });
  } catch (error: any) {
    logger.error('Error in getUserShortlists:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve shortlists' });
  }
}

/**
 * POST /api/v1/cf/shortlists/:collegeId
 * Save college to user's shortlist. Idempotent. Returns 404 if college is hidden or nonexistent.
 */
export async function addBookmark(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const rawCollegeId = req.params.collegeId || req.body?.collegeId;
    if (!rawCollegeId) {
      return res.status(400).json({ success: false, message: 'collegeId is required' });
    }
    const collegeId = String(rawCollegeId).trim();
    const { note = null, notes = null } = req.body || {};
    const finalNote = note || notes || null;

    // Verify college exists and is active
    const isUuid = UUID_REGEX.test(collegeId);
    const lookupClause = isUuid ? 'id = :collegeId::uuid' : 'slug = :collegeId';
    const checkSql = `SELECT id, status FROM cf_colleges WHERE (${lookupClause}) LIMIT 1;`;
    const check = await selectRows<{ id: string; status: string }>(sequelize, checkSql, { collegeId });

    if (check.length === 0 || check[0].status !== 'active') {
      return res.status(404).json({ success: false, message: 'College not found or unavailable' });
    }

    const targetCollegeId = check[0].id;

    const insertSql = `
      INSERT INTO cf_user_shortlists (id, user_id, college_id, note, created_at, updated_at)
      VALUES (gen_random_uuid(), :userId::uuid, :targetCollegeId::uuid, :finalNote, NOW(), NOW())
      ON CONFLICT (user_id, college_id)
      DO UPDATE SET note = EXCLUDED.note, updated_at = NOW();
    `;

    await execStatement(sequelize, insertSql, { userId, targetCollegeId, finalNote });

    return res.json({ success: true, message: 'College added to shortlist' });
  } catch (error: any) {
    logger.error('Error in addBookmark:', error);
    return res.status(500).json({ success: false, message: 'Failed to add bookmark' });
  }
}

/**
 * DELETE /api/v1/cf/shortlists/:collegeId
 * Remove college from user's shortlist.
 */
export async function removeBookmark(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { collegeId } = req.params;
    const isUuid = UUID_REGEX.test(collegeId);

    const deleteSql = isUuid
      ? `DELETE FROM cf_user_shortlists WHERE user_id = :userId::uuid AND college_id = :collegeId::uuid;`
      : `DELETE FROM cf_user_shortlists WHERE user_id = :userId::uuid AND college_id IN (SELECT id FROM cf_colleges WHERE slug = :collegeId);`;

    const affected = await execStatement(sequelize, deleteSql, { userId, collegeId });

    return res.json({
      success: true,
      message: affected > 0 ? 'College removed from shortlist' : 'College was not in shortlist',
    });
  } catch (error: any) {
    logger.error('Error in removeBookmark:', error);
    return res.status(500).json({ success: false, message: 'Failed to remove bookmark' });
  }
}

// ── 7. Admin CRUD & Status Management ────────────────────────────────────────

/**
 * POST /api/v1/cf/admin/colleges
 * Create a new institution (Admin). Writes to cf_change_log and invalidates facet cache.
 */
export async function createCollege(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const {
      name,
      state,
      district,
      city,
      pincode,
      institution_category = 'college',
      institutionCategory,
      collegeType,
      management,
      yearEstablished,
      websiteUrl,
      aishe_code,
      status = 'active',
      streams = [],
    } = req.body || {};

    const cat = institutionCategory || institution_category;

    if (!name || !state) {
      return res.status(400).json({
        success: false,
        message: 'Name and state are required fields',
      });
    }

    const canonicalState = normalizeStateName(state);
    if (!canonicalState) {
      return res.status(400).json({ success: false, message: `Invalid state: ${state}` });
    }

    const nameNorm = normalizeName(name);
    const dist = (district || 'general').trim();
    const baseSlug = slugify(`${name}-${dist}-${canonicalState}`, { lower: true, strict: true, trim: true });

    // Check slug collision and ensure uniqueness
    const checkSlugSql = 'SELECT slug FROM cf_colleges WHERE slug = :slug LIMIT 1;';
    const existing = await selectRows(sequelize, checkSlugSql, { slug: baseSlug });
    const finalSlug = existing.length > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const insertSql = `
      INSERT INTO cf_colleges (
        id, aishe_code, slug, name, name_normalized, state, district, city, pincode,
        institution_category, college_type, management, year_established,
        website_url, streams, status, data_completeness_score, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), :aisheCode, :slug, :name, :nameNorm, :state, :district, :city, :pincode,
        :category, :collegeType, :management, :yearEstablished,
        :websiteUrl, ARRAY[:streams]::text[], :status, 25, NOW(), NOW()
      )
      RETURNING id, aishe_code AS "aisheCode", slug, name, state, district, institution_category AS "institutionCategory", status;
    `;

    const inserted = await selectRows<any>(sequelize, insertSql, {
      aisheCode: aishe_code ? aishe_code.trim() : null,
      slug: finalSlug,
      name: name.trim(),
      nameNorm,
      state: canonicalState,
      district: district ? district.trim() : null,
      city: city ? city.trim() : null,
      pincode: pincode ? pincode.trim() : null,
      category: cat,
      collegeType: collegeType || null,
      management: management || null,
      yearEstablished: yearEstablished ? parseInt(yearEstablished, 10) : null,
      websiteUrl: websiteUrl ? websiteUrl.trim() : null,
      status,
      streams,
    });

    const newRecord = inserted[0];

    // Audit trail in cf_change_log
    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'college', :entityId::uuid, 'create', NULL, :newValue::jsonb, :userId::uuid, NOW());`,
        {
          entityId: newRecord.id,
          newValue: JSON.stringify(newRecord),
          userId,
        },
      );
    }

    // Invalidate bounded facet cache
    invalidateFacetCache();

    return res.status(201).json({
      success: true,
      message: 'College created successfully',
      data: { college: newRecord },
    });
  } catch (error: any) {
    logger.error('Error in createCollege:', error);
    return res.status(500).json({ success: false, message: 'Failed to create college' });
  }
}

/**
 * PUT /api/v1/cf/admin/colleges/:id
 * Update an institution (Admin). Prevents aishe_code mutation. Writes to cf_change_log.
 */
export async function updateCollege(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const isUuid = UUID_REGEX.test(id);
    if (!isUuid) {
      return res.status(400).json({ success: false, message: 'Valid college UUID is required' });
    }

    // Fetch existing record
    const existingRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_colleges WHERE id = :id LIMIT 1;`,
      { id },
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }
    const oldRecord = existingRows[0];

    // Validate aishe_code immutability
    if (req.body.aishe_code !== undefined && req.body.aishe_code !== oldRecord.aishe_code) {
      return res.status(400).json({
        success: false,
        message: 'aishe_code cannot be changed by update',
      });
    }

    const {
      name,
      state,
      city,
      district,
      pincode,
      institution_category,
      institutionCategory,
      websiteUrl,
      yearEstablished,
      collegeType,
      management,
      status,
    } = req.body || {};

    const updates: string[] = ['updated_at = NOW()'];
    const replacements: Record<string, any> = { id };

    if (name) {
      updates.push('name = :name', 'name_normalized = :nameNorm');
      replacements.name = name.trim();
      replacements.nameNorm = normalizeName(name.trim());
    }
    if (state) {
      const canonicalState = normalizeStateName(state);
      if (!canonicalState) {
        return res.status(400).json({ success: false, message: `Invalid state: ${state}` });
      }
      updates.push('state = :state');
      replacements.state = canonicalState;
    }
    const cat = institutionCategory || institution_category;
    if (cat) {
      updates.push('institution_category = :cat');
      replacements.cat = cat;
    }
    if (city !== undefined) {
      updates.push('city = :city');
      replacements.city = city ? city.trim() : null;
    }
    if (district !== undefined) {
      updates.push('district = :district');
      replacements.district = district ? district.trim() : null;
    }
    if (pincode !== undefined) {
      updates.push('pincode = :pincode');
      replacements.pincode = pincode ? pincode.trim() : null;
    }
    if (websiteUrl !== undefined) {
      updates.push('website_url = :websiteUrl');
      replacements.websiteUrl = websiteUrl ? websiteUrl.trim() : null;
    }
    if (yearEstablished !== undefined) {
      updates.push('year_established = :yearEstablished');
      replacements.yearEstablished = yearEstablished ? parseInt(yearEstablished, 10) : null;
    }
    if (collegeType !== undefined) {
      updates.push('college_type = :collegeType');
      replacements.collegeType = collegeType;
    }
    if (management !== undefined) {
      updates.push('management = :management');
      replacements.management = management;
    }
    if (status) {
      updates.push('status = :status');
      replacements.status = status;
    }

    const updateSql = `
      UPDATE cf_colleges
      SET ${updates.join(', ')}
      WHERE id = :id
      RETURNING id, aishe_code AS "aisheCode", name, slug, state, district, status;
    `;

    const result = await selectRows(sequelize, updateSql, replacements);
    const updatedRecord = result[0];

    // Audit trail in cf_change_log
    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'college', :entityId::uuid, 'update', :oldValue::jsonb, :newValue::jsonb, :userId::uuid, NOW());`,
        {
          entityId: id,
          oldValue: JSON.stringify(oldRecord),
          newValue: JSON.stringify(updatedRecord),
          userId,
        },
      );
    }

    // Invalidate bounded facet cache
    invalidateFacetCache();

    return res.json({
      success: true,
      message: 'College updated successfully',
      data: { college: updatedRecord },
    });
  } catch (error: any) {
    logger.error('Error in updateCollege:', error);
    return res.status(500).json({ success: false, message: 'Failed to update college' });
  }
}

/**
 * DELETE /api/v1/cf/admin/colleges/:id
 * Soft-delete an institution (status = 'hidden') (Admin). Writes to cf_change_log.
 */
export async function deleteCollege(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const isUuid = UUID_REGEX.test(id);
    if (!isUuid) {
      return res.status(400).json({ success: false, message: 'Valid college UUID is required' });
    }

    const existingRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_colleges WHERE id = :id LIMIT 1;`,
      { id },
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }
    const oldRecord = existingRows[0];

    const deleteSql = `
      UPDATE cf_colleges
      SET status = 'hidden', updated_at = NOW()
      WHERE id = :id;
    `;

    await execStatement(sequelize, deleteSql, { id });

    // Audit trail in cf_change_log
    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'college', :entityId::uuid, 'delete', :oldValue::jsonb, NULL, :userId::uuid, NOW());`,
        {
          entityId: id,
          oldValue: JSON.stringify(oldRecord),
          userId,
        },
      );
    }

    // Invalidate bounded facet cache
    invalidateFacetCache();

    return res.json({
      success: true,
      message: 'College deactivated successfully',
    });
  } catch (error: any) {
    logger.error('Error in deleteCollege:', error);
    return res.status(500).json({ success: false, message: 'Failed to deactivate college' });
  }
}

// ── 12. Dynamic Sitemaps (Prompt 12) ─────────────────────────────────────────

const CORE_STREAMS_FOR_SITEMAP = [
  'engineering',
  'medical',
  'management',
  'arts-and-science',
  'sciences',
  'commerce',
];

function getStaticListingUrls(baseUrl: string, todayStr: string): SitemapUrlEntry[] {
  const urls: SitemapUrlEntry[] = [
    { loc: `${baseUrl}/colleges`, lastmod: todayStr, changefreq: 'daily', priority: 0.9 },
    { loc: `${baseUrl}/colleges/predictor`, lastmod: todayStr, changefreq: 'weekly', priority: 0.8 },
    { loc: `${baseUrl}/colleges/advisor`, lastmod: todayStr, changefreq: 'weekly', priority: 0.8 },
  ];
  for (const st of INDIAN_STATES_UTS) {
    const stateSlug = slugifyState(st);
    urls.push({
      loc: `${baseUrl}/colleges/state/${stateSlug}`,
      lastmod: todayStr,
      changefreq: 'weekly',
      priority: 0.8,
    });
    for (const str of CORE_STREAMS_FOR_SITEMAP) {
      urls.push({
        loc: `${baseUrl}/colleges/state/${stateSlug}/${str}`,
        lastmod: todayStr,
        changefreq: 'weekly',
        priority: 0.7,
      });
    }
  }
  return urls;
}

/**
 * GET /api/v1/cf/sitemap-colleges.xml or /colleges/sitemap/index.xml
 * Returns Google-compliant Sitemap Index XML referencing chunked sitemaps.
 */
export async function getSitemapIndex(req: Request, res: Response) {
  try {
    const baseUrl = process.env.PUBLIC_BASE_URL || DEFAULT_SITE_BASE_URL;
    const threshold = Number(process.env.CF_INDEX_COMPLETENESS_THRESHOLD || DEFAULT_COMPLETENESS_INDEX_THRESHOLD);
    const todayStr = new Date().toISOString().split('T')[0];

    const countRows = await selectRows<{ total: string | number }>(
      sequelize,
      `SELECT COUNT(*) as total FROM cf_colleges WHERE status = 'active' AND data_completeness_score >= :threshold;`,
      { threshold }
    );
    const collegeCount = Number(countRows[0]?.total || 0);
    const staticUrls = getStaticListingUrls(baseUrl, todayStr);
    const totalUrls = staticUrls.length + collegeCount;
    const chunkCount = Math.max(1, Math.ceil(totalUrls / MAX_SITEMAP_CHUNK_SIZE));

    const chunkUrls: string[] = [];
    for (let i = 1; i <= chunkCount; i++) {
      chunkUrls.push(`${baseUrl}/sitemaps/colleges-${i}.xml`);
    }

    const xml = buildSitemapIndexXml(chunkUrls, todayStr);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=3600');
    return res.status(200).send(xml);
  } catch (error: any) {
    logger.error('Error generating sitemap index:', error);
    return res.status(500).send('<?xml version="1.0" encoding="UTF-8"?><error>Failed to generate sitemap index</error>');
  }
}

/**
 * GET /api/v1/cf/sitemaps/colleges-:chunkIndex.xml or /colleges/sitemap/chunk-:chunkIndex.xml
 * Returns Google-compliant UrlSet XML chunk (max 5,000 URLs).
 */
export async function getSitemapChunk(req: Request, res: Response) {
  try {
    const rawIndex = req.params.chunkIndex;
    const chunkIndex = parseInt(rawIndex, 10);
    if (isNaN(chunkIndex) || chunkIndex < 1) {
      return res.status(400).send('<?xml version="1.0" encoding="UTF-8"?><error>Invalid chunk index</error>');
    }

    const baseUrl = process.env.PUBLIC_BASE_URL || DEFAULT_SITE_BASE_URL;
    const threshold = Number(process.env.CF_INDEX_COMPLETENESS_THRESHOLD || DEFAULT_COMPLETENESS_INDEX_THRESHOLD);
    const todayStr = new Date().toISOString().split('T')[0];

    const staticUrls = getStaticListingUrls(baseUrl, todayStr);
    const staticCount = staticUrls.length;

    let entries: SitemapUrlEntry[] = [];

    if (chunkIndex === 1) {
      entries.push(...staticUrls);
      const collegeLimit = MAX_SITEMAP_CHUNK_SIZE - staticCount;
      if (collegeLimit > 0) {
        const collegeRows = await selectRows<{ slug: string; data_completeness_score: number; updated_at?: Date }>(
          sequelize,
          `SELECT slug, data_completeness_score, updated_at
           FROM cf_colleges
           WHERE status = 'active' AND data_completeness_score >= :threshold
           ORDER BY data_completeness_score DESC, latest_nirf_rank ASC NULLS LAST
           LIMIT :limit OFFSET 0;`,
          { threshold, limit: collegeLimit }
        );
        for (const col of collegeRows) {
          entries.push({
            loc: `${baseUrl}/colleges/${col.slug}`,
            lastmod: col.updated_at ? new Date(col.updated_at).toISOString().split('T')[0] : todayStr,
            changefreq: 'weekly',
            priority: col.data_completeness_score >= 80 ? 0.8 : 0.6,
          });
        }
      }
    } else {
      const offset = (chunkIndex - 1) * MAX_SITEMAP_CHUNK_SIZE - staticCount;
      const collegeRows = await selectRows<{ slug: string; data_completeness_score: number; updated_at?: Date }>(
        sequelize,
        `SELECT slug, data_completeness_score, updated_at
         FROM cf_colleges
         WHERE status = 'active' AND data_completeness_score >= :threshold
         ORDER BY data_completeness_score DESC, latest_nirf_rank ASC NULLS LAST
         LIMIT :limit OFFSET :offset;`,
        { threshold, limit: MAX_SITEMAP_CHUNK_SIZE, offset: Math.max(0, offset) }
      );
      if (collegeRows.length === 0) {
        return res.status(404).send('<?xml version="1.0" encoding="UTF-8"?><error>Sitemap chunk not found</error>');
      }
      for (const col of collegeRows) {
        entries.push({
          loc: `${baseUrl}/colleges/${col.slug}`,
          lastmod: col.updated_at ? new Date(col.updated_at).toISOString().split('T')[0] : todayStr,
          changefreq: 'weekly',
          priority: col.data_completeness_score >= 80 ? 0.8 : 0.6,
        });
      }
    }

    const xml = buildUrlsetXml(entries);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=3600');
    return res.status(200).send(xml);
  } catch (error: any) {
    logger.error('Error generating sitemap chunk:', error);
    return res.status(500).send('<?xml version="1.0" encoding="UTF-8"?><error>Failed to generate sitemap chunk</error>');
  }
}
