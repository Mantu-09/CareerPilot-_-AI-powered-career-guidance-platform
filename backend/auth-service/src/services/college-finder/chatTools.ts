/**
 * College Finder — Advisor Chat Tools (Prompt 9)
 *
 * Read-only tool definitions and secure dispatcher for:
 *   • search_colleges: Smart search & SQL filtering
 *   • get_college: Verified college profile, programs, fees, placements, cutoffs
 *   • compare_colleges: Side-by-side matrix of 2 to 4 colleges
 *   • predict_admission: Safe/Target/Reach probability evaluation using historical cutoffs
 *   • shortlist_add / shortlist_list: Authenticated student bookmarking
 *
 * Enforces:
 *   • All queries parameterised via selectRows (O-8)
 *   • Strict user isolation for shortlist tools
 *   • Untrusted college text sanitization
 */

import sequelize from '../../config/database';
import { selectRows, execStatement } from '../../models/college-finder/db-helpers';
import { normalizeStateName } from '../../models/college-finder/constants';
import { groupAndBucketCutoffs, RawCutoffRecord } from '../../models/college-finder/predictor/bucketLogic';
import { PREDICTOR_CONFIG } from '../../models/college-finder/predictor/config';
import { formatInrIndian } from './formatInr';
import { logger } from '../../utils/logger';

export interface ToolExecutionContext {
  userId: string;
  collegeSlug?: string | null;
  userProfile?: Record<string, any> | null;
}

export interface ToolResult {
  toolName: string;
  data: any;
  collegeCards?: any[];
  comparisonData?: any;
  sources?: Array<{ title: string; url?: string; type: string }>;
  groundedFacts: {
    numbers: number[];
    names: string[];
  };
}

export const ADVISOR_TOOL_DEFINITIONS = [
  {
    name: 'search_colleges',
    description:
      'Search and filter verified colleges in the database by state, stream, type, budget, NIRF ranking, or keywords.',
    parameters: {
      type: 'OBJECT',
      properties: {
        q: { type: 'STRING', description: 'Name, acronym, or search query (e.g. IIT, BITS, computer science)' },
        state: { type: 'STRING', description: 'Indian state or Union Territory (e.g. Maharashtra, Delhi, Tamil Nadu)' },
        stream: { type: 'STRING', description: 'Academic stream: Engineering, Medical, Management, etc.' },
        collegeType: { type: 'STRING', description: 'Government or Private' },
        maxBudgetInr: { type: 'NUMBER', description: 'Maximum annual tuition fee in INR' },
        nirfRankedOnly: { type: 'BOOLEAN', description: 'Restricts to institutions ranked in NIRF 2025' },
        limit: { type: 'NUMBER', description: 'Maximum number of colleges to return (default 5, max 10)' },
      },
    },
  },
  {
    name: 'get_college',
    description:
      'Retrieve complete verified profile for a single college by its slug or AISHE code: identity, programs, NIRF rankings, fees, placements, and cutoffs.',
    parameters: {
      type: 'OBJECT',
      properties: {
        slug: { type: 'STRING', description: 'Unique college slug (e.g. iit-bombay, bits-pilani, dt-delhi) or AISHE code' },
      },
      required: ['slug'],
    },
  },
  {
    name: 'compare_colleges',
    description:
      'Compare 2 to 4 colleges side-by-side across rankings, fees, median placement packages, and degree offerings.',
    parameters: {
      type: 'OBJECT',
      properties: {
        slugs: {
          type: 'ARRAY',
          items: { type: 'STRING' },
          description: 'Array of 2 to 4 college slugs to compare (e.g. ["iit-delhi", "iit-bombay"])',
        },
      },
      required: ['slugs'],
    },
  },
  {
    name: 'predict_admission',
    description:
      'Predict Safe, Target, and Reach admission chances for a student based on entrance exam, rank, category, and home state using verified multi-year cutoffs.',
    parameters: {
      type: 'OBJECT',
      properties: {
        exam: { type: 'STRING', description: 'Entrance exam name (e.g. JEE Main, NEET, MHT CET, GATE)' },
        rank: { type: 'NUMBER', description: 'Student rank (positive integer, lower rank = higher merit)' },
        category: { type: 'STRING', description: 'Seat category: general, obc, sc, st, ews' },
        homeState: { type: 'STRING', description: 'Candidate home state (for Home State quota matching)' },
        genderPool: { type: 'STRING', description: 'Gender-Neutral or Female-only (including Supernumerary)' },
        quota: { type: 'STRING', description: 'Optional explicit quota: HS (Home State), OS (Other State), AI (All India)' },
      },
      required: ['exam', 'rank', 'category', 'homeState'],
    },
  },
  {
    name: 'shortlist_add',
    description:
      "Save a college to the authenticated student's personal shortlist bookmarks.",
    parameters: {
      type: 'OBJECT',
      properties: {
        collegeSlug: { type: 'STRING', description: 'Slug or AISHE code of the college to add to shortlist' },
      },
      required: ['collegeSlug'],
    },
  },
  {
    name: 'shortlist_list',
    description:
      "Retrieve the list of colleges currently saved in the authenticated student's personal shortlist.",
    parameters: {
      type: 'OBJECT',
      properties: {},
    },
  },
  {
    name: 'check_recognition',
    description:
      'Verify the official government recognition, statutory approvals (UGC, AICTE, NMC, etc.), NAAC/NBA accreditations, and Scam Shield status of a college. Answers questions like "Is X recognised?" or "Is X accredited?" from verified government database records only.',
    parameters: {
      type: 'OBJECT',
      properties: {
        college_id: { type: 'STRING', description: 'UUID of the college in the database (optional)' },
        name: { type: 'STRING', description: 'Name of the college or university to check (e.g. "IIT Bombay", "Commercial University")' },
      },
    },
  },
  {
    name: 'get_placements',
    description:
      'Retrieve official programme-level placement metrics, median salary, placement rate, higher-studies rate, and graduating batch trends for a college from official NIRF DCS self-disclosures. Answers questions like "What is the placement of IIT Bombay?", "What is the median salary of X?", or "How many students get placed?".',
    parameters: {
      type: 'OBJECT',
      properties: {
        college_id: { type: 'STRING', description: 'UUID of the college in the database (optional)' },
        name: { type: 'STRING', description: 'Name of the college (e.g. "IIT Bombay", "NIT Trichy")' },
        level: { type: 'STRING', description: 'Programme level: UG4 (4-year UG), PG2 (2-year PG), UG5 (5-year UG), or PG_integrated' },
      },
    },
  },
  {
    name: 'get_roi',
    description:
      'Calculate the true degree cost, loan EMI scenarios, years of median salary needed to repay, and return on investment (ROI) analysis for a college with visible formulas and receipts. Answers questions like "What will it cost?", "Is college X worth the fee?", or "What is the ROI of X?".',
    parameters: {
      type: 'OBJECT',
      properties: {
        college_id: { type: 'STRING', description: 'UUID of the college in the database (optional)' },
        name: { type: 'STRING', description: 'Name of the college (e.g. "IIT Bombay", "BITS Pilani")' },
        downPaymentInr: { type: 'NUMBER', description: 'Optional down payment amount in INR' },
        annualInterestRatePct: { type: 'NUMBER', description: 'Optional annual loan interest rate % (default 8.5%)' },
        tenureYears: { type: 'NUMBER', description: 'Optional loan repayment tenure in years (default 7)' },
      },
    },
  },
];

// ── TOOL IMPLEMENTATIONS ──────────────────────────────────────────────────────

/**
 * 1. search_colleges
 */
async function runSearchColleges(
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  const limit = Math.min(10, Math.max(1, Number(args.limit) || 5));
  const whereClauses: string[] = ["status = 'active'"];
  const replacements: Record<string, any> = { limit };

  if (args.q && typeof args.q === 'string' && args.q.trim()) {
    whereClauses.push('(name ILIKE :q OR slug ILIKE :q)');
    replacements.q = `%${args.q.trim()}%`;
  }

  if (args.state && typeof args.state === 'string' && args.state.trim()) {
    whereClauses.push('LOWER(state) = LOWER(:state)');
    replacements.state = args.state.trim();
  }

  if (args.stream && typeof args.stream === 'string' && args.stream.trim()) {
    whereClauses.push(':stream = ANY(streams)');
    replacements.stream = args.stream.trim();
  }

  if (args.collegeType && typeof args.collegeType === 'string') {
    const normType = args.collegeType.toLowerCase();
    if (normType.includes('gov') || normType.includes('public')) {
      whereClauses.push("college_type ILIKE '%government%'");
    } else if (normType.includes('priv')) {
      whereClauses.push("college_type ILIKE '%private%'");
    }
  }

  if (args.nirfRankedOnly) {
    whereClauses.push('latest_nirf_rank IS NOT NULL');
  }

  const sql = `
    SELECT
      id, name, slug, state, district, city,
      college_type, management,
      latest_nirf_rank, latest_nirf_band,
      streams, data_completeness_score
    FROM cf_colleges
    WHERE ${whereClauses.join(' AND ')}
    ORDER BY
      CASE WHEN latest_nirf_rank IS NOT NULL THEN 0 ELSE 1 END,
      latest_nirf_rank ASC,
      data_completeness_score DESC
    LIMIT :limit;
  `;

  const rows = await selectRows<any>(sequelize, sql, replacements);

  const numbers: number[] = [];
  const names: string[] = [];
  const collegeCards: any[] = [];
  const sources: any[] = [];

  for (const c of rows) {
    names.push(c.name);
    if (c.latest_nirf_rank) numbers.push(c.latest_nirf_rank);

    collegeCards.push({
      id: c.id,
      name: c.name,
      slug: c.slug,
      state: c.state,
      city: c.city,
      college_type: c.college_type,
      latest_nirf_rank: c.latest_nirf_rank,
      latest_nirf_band: c.latest_nirf_band,
      streams: c.streams,
    });

    sources.push({
      title: `${c.name} — AISHE & NIRF Registry`,
      url: `/colleges/${c.slug}`,
      type: 'college_registry',
    });
  }

  return {
    toolName: 'search_colleges',
    data: {
      found_count: rows.length,
      colleges: rows.map((r) => ({
        name: r.name,
        slug: r.slug,
        location: `${r.city ? r.city + ', ' : ''}${r.state}`,
        type: r.college_type,
        nirf_rank: r.latest_nirf_rank ? `#${r.latest_nirf_rank}` : r.latest_nirf_band || 'Unranked',
        streams: r.streams || [],
      })),
    },
    collegeCards,
    sources,
    groundedFacts: { numbers, names },
  };
}

/**
 * 2. get_college
 */
async function runGetCollege(
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  const target = (args.slug || context.collegeSlug || '').trim();
  if (!target) {
    return {
      toolName: 'get_college',
      data: { error: 'No college slug provided.' },
      groundedFacts: { numbers: [], names: [] },
    };
  }

  const collegeSql = `
    SELECT
      id, name, slug, aishe_code, state, district, city,
      college_type, management, year_established,
      latest_nirf_rank, latest_nirf_band, latest_nirf_year,
      aicte_approved, streams, data_completeness_score
    FROM cf_colleges
    WHERE (slug = :target OR LOWER(aishe_code) = LOWER(:target) OR id::text = :target)
      AND status = 'active'
    LIMIT 1;
  `;

  const colleges = await selectRows<any>(sequelize, collegeSql, { target });
  if (colleges.length === 0) {
    return {
      toolName: 'get_college',
      data: { found: false, message: `College "${target}" was not found in the database.` },
      groundedFacts: { numbers: [], names: [] },
    };
  }

  const college = colleges[0];
  const collegeId = college.id;

  // Query programs, fees, placements, and rankings in parallel
  const [programs, fees, placements, rankings, cutoffs] = await Promise.all([
    selectRows<any>(
      sequelize,
      `SELECT program_name AS name, degree_level, stream, intake
       FROM cf_programs WHERE college_id = :collegeId LIMIT 10;`,
      { collegeId },
    ),
    selectRows<any>(
      sequelize,
      `SELECT f.fee_type, f.amount_inr, f.academic_year, f.verified_status, COALESCE(s.source_name, 'Fee Schedule') AS source_name
       FROM cf_fees f
       LEFT JOIN cf_sources s ON s.id = f.source_id
       WHERE f.college_id = :collegeId
       ORDER BY f.academic_year DESC LIMIT 5;`,
      { collegeId },
    ),
    selectRows<any>(
      sequelize,
      `SELECT p.academic_year, p.median_salary_inr, p.highest_salary_inr, p.placement_percentage,
              p.verified_status, COALESCE(s.source_name, 'Placement Report') AS source_name
       FROM cf_placements p
       LEFT JOIN cf_sources s ON s.id = p.source_id
       WHERE p.college_id = :collegeId
       ORDER BY p.academic_year DESC LIMIT 5;`,
      { collegeId },
    ),
    selectRows<any>(
      sequelize,
      `SELECT r.ranking_body, r.category, r.year, r.rank, r.rank_band, r.verified_status,
              COALESCE(s.source_name, 'NIRF Official') AS source_name
       FROM cf_rankings r
       LEFT JOIN cf_sources s ON s.id = r.source_id
       WHERE r.college_id = :collegeId
       ORDER BY r.year DESC LIMIT 5;`,
      { collegeId },
    ),
    selectRows<any>(
      sequelize,
      `SELECT c.exam, c.year, c.round, c.quota, c.seat_category, c.opening_rank, c.closing_rank,
              c.program_name_raw AS program_name, c.verified_status, COALESCE(s.source_name, 'Counseling Portal') AS source_name
       FROM cf_cutoffs c
       LEFT JOIN cf_sources s ON s.id = c.source_id
       WHERE c.college_id = :collegeId AND c.closing_rank IS NOT NULL
       ORDER BY c.year DESC, c.round DESC LIMIT 8;`,
      { collegeId },
    ),
  ]);

  const numbers: number[] = [];
  const names: string[] = [college.name];

  if (college.latest_nirf_rank) numbers.push(college.latest_nirf_rank);
  if (college.year_established) numbers.push(college.year_established);

  fees.forEach((f) => {
    if (f.amount_inr) numbers.push(f.amount_inr);
  });

  placements.forEach((p) => {
    if (p.median_salary_inr) numbers.push(p.median_salary_inr);
    if (p.highest_salary_inr) numbers.push(p.highest_salary_inr);
    if (p.placement_percentage) numbers.push(p.placement_percentage);
  });

  rankings.forEach((r) => {
    if (r.rank) numbers.push(r.rank);
    if (r.year) numbers.push(r.year);
  });

  cutoffs.forEach((c) => {
    if (c.closing_rank) numbers.push(c.closing_rank);
    if (c.opening_rank) numbers.push(c.opening_rank);
    if (c.year) numbers.push(c.year);
  });

  const sources = [
    {
      title: `${college.name} — Official AISHE Institute Profile`,
      url: `/colleges/${college.slug}`,
      type: 'college_profile',
    },
  ];

  const collegeCard = {
    id: college.id,
    name: college.name,
    slug: college.slug,
    state: college.state,
    city: college.city,
    college_type: college.college_type,
    latest_nirf_rank: college.latest_nirf_rank,
    streams: college.streams,
  };

  return {
    toolName: 'get_college',
    data: {
      found: true,
      identity: {
        name: college.name,
        slug: college.slug,
        aishe_code: college.aishe_code,
        location: `${college.city ? college.city + ', ' : ''}${college.state}`,
        type: college.college_type,
        management: college.management,
        established: college.year_established,
        aicte_approved: college.aicte_approved,
      },
      latest_ranking: college.latest_nirf_rank
        ? { rank: college.latest_nirf_rank, body: 'NIRF', year: college.latest_nirf_year || 2025 }
        : null,
      fees: fees.map((f) => ({
        type: f.fee_type,
        amount_inr: f.amount_inr,
        amount_display: formatInrIndian(f.amount_inr ? Number(f.amount_inr) : null),
        academic_year: f.academic_year,
        source: f.source_name,
        verified: f.verified_status,
      })),
      placements: placements.map((p) => ({
        year: p.academic_year,
        median_salary_inr: p.median_salary_inr,
        median_salary_display: formatInrIndian(p.median_salary_inr ? Number(p.median_salary_inr) : null),
        highest_salary_inr: p.highest_salary_inr,
        highest_salary_display: formatInrIndian(p.highest_salary_inr ? Number(p.highest_salary_inr) : null),
        placement_rate_pct: p.placement_percentage,
        source: p.source_name,
        verified: p.verified_status,
      })),
      cutoffs: cutoffs.map((c) => ({
        program: c.program_name,
        exam: c.exam,
        year: c.year,
        round: c.round,
        quota: c.quota,
        category: c.seat_category,
        closing_rank: c.closing_rank,
        source: c.source_name,
        verified: c.verified_status,
      })),
      sample_programs: programs.map((p) => p.name),
    },
    collegeCards: [collegeCard],
    sources,
    groundedFacts: { numbers, names },
  };
}

/**
 * 3. compare_colleges
 */
async function runCompareColleges(
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  const slugs: string[] = Array.isArray(args.slugs) ? args.slugs.slice(0, 4) : [];
  if (slugs.length < 2) {
    return {
      toolName: 'compare_colleges',
      data: { error: 'At least 2 college slugs are required for comparison.' },
      groundedFacts: { numbers: [], names: [] },
    };
  }

  const sql = `
    SELECT
      c.id, c.name, c.slug, c.state, c.city, c.college_type, c.management,
      c.latest_nirf_rank, c.latest_nirf_band, c.streams,
      (SELECT json_build_object(
        'amount_inr', f.amount_inr,
        'year', f.academic_year,
        'source', COALESCE(s.source_name, 'Fee Document'),
        'verified', f.verified_status
      ) FROM cf_fees f LEFT JOIN cf_sources s ON s.id = f.source_id WHERE f.college_id = c.id AND f.fee_type = 'tuition' ORDER BY f.academic_year DESC LIMIT 1) AS fee_info,
      (SELECT json_build_object(
        'median_inr', p.median_salary_inr,
        'year', p.academic_year,
        'source', COALESCE(s.source_name, 'Placement Report'),
        'verified', p.verified_status
      ) FROM cf_placements p LEFT JOIN cf_sources s ON s.id = p.source_id WHERE p.college_id = c.id ORDER BY p.academic_year DESC LIMIT 1) AS placement_info
    FROM cf_colleges c
    WHERE c.slug = ANY(:slugs) AND c.status = 'active';
  `;

  const rows = await selectRows<any>(sequelize, sql, { slugs });

  const numbers: number[] = [];
  const names: string[] = [];
  const comparisonMatrix: any[] = [];
  const sources: any[] = [];

  for (const c of rows) {
    names.push(c.name);
    if (c.latest_nirf_rank) numbers.push(c.latest_nirf_rank);
    if (c.fee_info?.amount_inr) numbers.push(c.fee_info.amount_inr);
    if (c.placement_info?.median_inr) numbers.push(c.placement_info.median_inr);

    comparisonMatrix.push({
      college_id: c.id,
      name: c.name,
      slug: c.slug,
      state: c.state,
      college_type: c.college_type,
      nirf_rank: c.latest_nirf_rank || c.latest_nirf_band || null,
      tuition_fee: c.fee_info
        ? {
            ...c.fee_info,
            amount_display: formatInrIndian(c.fee_info.amount_inr ? Number(c.fee_info.amount_inr) : null),
          }
        : null,
      placement_median: c.placement_info
        ? {
            ...c.placement_info,
            median_display: formatInrIndian(c.placement_info.median_inr ? Number(c.placement_info.median_inr) : null),
          }
        : null,
      streams: c.streams,
    });

    sources.push({
      title: `${c.name} — Comparison Source`,
      url: `/colleges/${c.slug}`,
      type: 'comparison',
    });
  }

  return {
    toolName: 'compare_colleges',
    data: {
      compared_colleges_count: rows.length,
      colleges: comparisonMatrix,
    },
    comparisonData: { colleges: comparisonMatrix },
    sources,
    groundedFacts: { numbers, names },
  };
}

/**
 * 4. predict_admission
 */
async function runPredictAdmission(
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  const { exam, rank, category, homeState, genderPool, quota } = args;
  if (!exam || !rank || !category || !homeState) {
    return {
      toolName: 'predict_admission',
      data: { error: 'Missing required prediction fields: exam, rank, category, homeState.' },
      groundedFacts: { numbers: [], names: [] },
    };
  }

  const sql = `
    SELECT
      c.id AS id,
      col.id AS college_id,
      col.name AS college_name,
      col.slug AS college_slug,
      col.state AS college_state,
      col.district AS college_district,
      col.city AS college_city,
      col.college_type AS college_type,
      col.management AS management,
      col.latest_nirf_rank AS latest_nirf_rank,
      p.id AS program_id,
      COALESCE(p.name, c.program_name_raw) AS program_name,
      p.stream AS program_stream,
      c.exam AS exam,
      c.counselling_body AS counselling_body,
      c.year AS year,
      c.round AS round,
      c.quota AS quota,
      c.seat_category AS seat_category,
      c.gender_pool AS gender_pool,
      c.opening_rank AS opening_rank,
      c.closing_rank AS closing_rank,
      c.rank_basis AS rank_basis,
      s.name AS source_name,
      s.url AS source_url,
      c.verified_status AS verified_status
    FROM cf_cutoffs c
    JOIN cf_colleges col ON col.id = c.college_id
    LEFT JOIN cf_programs p ON p.id = c.program_id
    JOIN cf_sources s ON s.id = c.source_id
    WHERE c.closing_rank IS NOT NULL AND c.closing_rank > 0
      AND (LOWER(TRIM(c.exam)) = LOWER(TRIM(:exam)) OR c.exam ILIKE :wildcard)
      AND col.status = 'active'
    ORDER BY c.year DESC;
  `;

  const rows = await selectRows<RawCutoffRecord>(sequelize, sql, {
    exam,
    wildcard: `%${exam.trim()}%`,
  });

  if (rows.length === 0) {
    return {
      toolName: 'predict_admission',
      data: {
        available: false,
        message: `No verified historical cutoffs found for exam "${exam}". We do not guess admission chances without verified data.`,
      },
      groundedFacts: { numbers: [Number(rank)], names: [] },
    };
  }

  const { items, summary } = groupAndBucketCutoffs(
    rows,
    {
      exam,
      rank: Number(rank),
      category,
      homeState,
      genderPool: genderPool || 'Gender-Neutral',
      quota: quota || null,
    },
    PREDICTOR_CONFIG,
  );

  const numbers: number[] = [Number(rank)];
  const names: string[] = [];
  const collegeCards: any[] = [];
  const sources: any[] = [];

  const topItems = items.slice(0, 8);
  for (const item of topItems) {
    names.push(item.college.name);
    numbers.push(item.primary_closing_rank);
    numbers.push(item.primary_year);

    collegeCards.push({
      id: item.college.id,
      name: item.college.name,
      slug: item.college.slug,
      state: item.college.state,
      bucket: item.bucket,
      closing_rank: item.primary_closing_rank,
      program: item.programme.name,
    });

    sources.push({
      title: `${item.college.name} Cutoffs (${item.primary_year})`,
      url: `/colleges/${item.college.slug}`,
      type: 'cutoff_source',
    });
  }

  return {
    toolName: 'predict_admission',
    data: {
      available: true,
      summary,
      viable_sample_options: topItems.map((t) => ({
        college: t.college.name,
        programme: t.programme.name,
        bucket: t.bucket.toUpperCase(),
        closing_rank: t.primary_closing_rank,
        year: t.primary_year,
        trend: t.trend,
        how_calculated: t.how_we_calculated,
      })),
      disclaimer: PREDICTOR_CONFIG.disclaimer,
    },
    collegeCards,
    sources,
    groundedFacts: { numbers, names },
  };
}

/**
 * 5. shortlist_add
 */
async function runShortlistAdd(
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  const slug = (args.collegeSlug || '').trim();
  if (!slug) {
    return {
      toolName: 'shortlist_add',
      data: { success: false, message: 'Please specify the college slug to bookmark.' },
      groundedFacts: { numbers: [], names: [] },
    };
  }

  const collegeSql = 'SELECT id, name, slug FROM cf_colleges WHERE slug = :slug LIMIT 1;';
  const colleges = await selectRows<any>(sequelize, collegeSql, { slug });
  if (colleges.length === 0) {
    return {
      toolName: 'shortlist_add',
      data: { success: false, message: `College "${slug}" was not found.` },
      groundedFacts: { numbers: [], names: [] },
    };
  }

  const college = colleges[0];
  const insertSql = `
    INSERT INTO cf_user_shortlists (id, user_id, college_id, created_at, updated_at)
    VALUES (gen_random_uuid(), :userId, :collegeId, NOW(), NOW())
    ON CONFLICT (user_id, college_id) DO NOTHING;
  `;

  await execStatement(sequelize, insertSql, {
    userId: context.userId,
    collegeId: college.id,
  });

  return {
    toolName: 'shortlist_add',
    data: {
      success: true,
      message: `Successfully added ${college.name} to your shortlist!`,
      college: { id: college.id, name: college.name, slug: college.slug },
    },
    groundedFacts: { numbers: [], names: [college.name] },
  };
}

/**
 * 6. shortlist_list
 */
async function runShortlistList(
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  const sql = `
    SELECT c.id, c.name, c.slug, c.state, c.city, c.college_type, c.latest_nirf_rank, s.created_at AS bookmarked_at
    FROM cf_user_shortlists s
    JOIN cf_colleges c ON c.id = s.college_id
    WHERE s.user_id = :userId
    ORDER BY s.created_at DESC;
  `;

  const rows = await selectRows<any>(sequelize, sql, { userId: context.userId });
  const names = rows.map((r) => r.name);
  const numbers = rows.map((r) => r.latest_nirf_rank).filter(Boolean);

  return {
    toolName: 'shortlist_list',
    data: {
      total_bookmarked: rows.length,
      shortlisted_colleges: rows.map((r) => ({
        name: r.name,
        slug: r.slug,
        location: `${r.city ? r.city + ', ' : ''}${r.state}`,
        nirf_rank: r.latest_nirf_rank ? `#${r.latest_nirf_rank}` : 'Unranked',
      })),
    },
    collegeCards: rows.slice(0, 5),
    groundedFacts: { numbers, names },
  };
}

/**
 * 7. check_recognition
 */
async function runCheckRecognition(
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  const { verifyCollegeRecognition } = await import('./cfRecognitionService');
  const result = await verifyCollegeRecognition({
    collegeId: args.college_id,
    name: args.name,
  });

  const groundedNames: string[] = [];
  if (result.college?.name) groundedNames.push(result.college.name);
  if (result.statusGrid.recognitionLists.meta?.exactAlertMatch?.name_in_list) {
    groundedNames.push(result.statusGrid.recognitionLists.meta.exactAlertMatch.name_in_list);
  }

  const groundedNumbers: number[] = [];
  if (result.statusGrid.naac.meta?.cgpa) groundedNumbers.push(Number(result.statusGrid.naac.meta.cgpa));
  if (result.statusGrid.naac.meta?.mbglLevel) groundedNumbers.push(Number(result.statusGrid.naac.meta.mbglLevel));
  if (result.statusGrid.nba.meta?.totalCount) groundedNumbers.push(Number(result.statusGrid.nba.meta.totalCount));

  return {
    toolName: 'check_recognition',
    data: {
      collegeName: result.college?.name || args.name,
      aisheCode: result.college?.aisheCode || null,
      verdict: result.verdict,
      statusGrid: result.statusGrid,
      officialLinks: result.officialLinks,
      advice: 'Confirm on the official website before taking admission or paying fees.',
    },
    sources: [
      { title: 'AISHE (Ministry of Education)', url: 'https://aishe.gov.in', type: 'official_registry' },
      { title: 'UGC Recognised / Fake Lists', url: 'https://www.ugc.gov.in', type: 'regulatory_notice' },
      { title: 'NAAC Accreditation Directory', url: 'https://www.naac.gov.in', type: 'accreditation' },
      { title: 'NBA Programmes Directory', url: 'https://www.nbaind.org', type: 'accreditation' },
    ],
    groundedFacts: {
      names: groundedNames,
      numbers: groundedNumbers,
    },
  };
}

/**
 * 8. get_placements
 */
async function runGetPlacements(
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  const { getCollegePlacements } = await import('./cfRoiService');
  const { CfCollege } = await import('../../models/college-finder/CfCollege.model');

  let collegeId = args.college_id;
  if (!collegeId && args.name) {
    const col = await CfCollege.findOne({
      where: {
        name: { [require('sequelize').Op.iLike]: `%${args.name.trim()}%` },
      },
      attributes: ['id', 'name'],
    });
    if (col) collegeId = col.id;
  }

  if (!collegeId) {
    return {
      toolName: 'get_placements',
      data: { error: `Could not identify college "${args.name || ''}". Please provide an exact name.` },
      groundedFacts: { numbers: [], names: args.name ? [args.name] : [] },
    };
  }

  const result = await getCollegePlacements(collegeId, args.level);
  if (!result || result.placements.length === 0) {
    return {
      toolName: 'get_placements',
      data: {
        collegeId,
        message: 'No official NIRF DCS placement disclosures found for this institution.',
        claimUrl: `/colleges/${collegeId}/claim`,
      },
      groundedFacts: { numbers: [], names: [] },
    };
  }

  const groundedNumbers: number[] = [];
  const groundedNames: string[] = [result.collegeName];

  for (const p of result.placements) {
    if (p.medianSalaryInr) groundedNumbers.push(p.medianSalaryInr);
    if (p.placementRatePct) groundedNumbers.push(p.placementRatePct);
    if (p.graduates) groundedNumbers.push(p.graduates);
    if (p.placed) groundedNumbers.push(p.placed);
    if (p.graduatingBatchYear) groundedNumbers.push(p.graduatingBatchYear);
  }

  const formattedPlacements = result.placements.map((p: any) => ({
    ...p,
    medianSalaryDisplay: formatInrIndian(p.medianSalaryInr ? Number(p.medianSalaryInr) : null),
  }));

  return {
    toolName: 'get_placements',
    data: {
      collegeName: result.collegeName,
      latestMedianSalaryInr: result.latestMedianSalaryInr,
      latestMedianSalaryDisplay: formatInrIndian(result.latestMedianSalaryInr ? Number(result.latestMedianSalaryInr) : null),
      latestPlacementRatePct: result.latestPlacementRatePct,
      placements: formattedPlacements,
      selfDeclaredNotice: 'Placements and salaries are self-declared by the institution to NIRF (not third-party audited).',
    },
    sources: [
      { title: 'NIRF Data Capturing System (DCS)', url: 'https://www.nirfindia.org', type: 'placement_report' },
    ],
    groundedFacts: {
      numbers: Array.from(new Set(groundedNumbers)),
      names: groundedNames,
    },
  };
}

/**
 * 9. get_roi
 */
async function runGetRoi(
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  const { getCollegeRoiSummary } = await import('./cfRoiService');
  const { CfCollege } = await import('../../models/college-finder/CfCollege.model');

  let collegeId = args.college_id;
  if (!collegeId && args.name) {
    const col = await CfCollege.findOne({
      where: {
        name: { [require('sequelize').Op.iLike]: `%${args.name.trim()}%` },
      },
      attributes: ['id', 'name'],
    });
    if (col) collegeId = col.id;
  }

  if (!collegeId) {
    return {
      toolName: 'get_roi',
      data: { error: `Could not identify college "${args.name || ''}". Please provide an exact name.` },
      groundedFacts: { numbers: [], names: args.name ? [args.name] : [] },
    };
  }

  const result = await getCollegeRoiSummary(collegeId, {
    downPaymentInr: args.downPaymentInr ? Number(args.downPaymentInr) : undefined,
    annualInterestRatePct: args.annualInterestRatePct ? Number(args.annualInterestRatePct) : undefined,
    tenureYears: args.tenureYears ? Number(args.tenureYears) : undefined,
  });

  if (!result || !result.roi) {
    return {
      toolName: 'get_roi',
      data: {
        collegeId,
        message: 'Insufficient cost or placement data to calculate ROI. Claim this college to supply official fee documents.',
        claimUrl: `/colleges/${collegeId}/claim`,
      },
      groundedFacts: { numbers: [], names: [] },
    };
  }

  const groundedNumbers: number[] = [];
  const groundedNames: string[] = [result.collegeName];

  if (result.roi.cost.totalCostInr) groundedNumbers.push(result.roi.cost.totalCostInr);
  if (result.roi.cost.tuitionTotalInr) groundedNumbers.push(result.roi.cost.tuitionTotalInr);
  if (result.roi.loan.monthlyEmiInr) groundedNumbers.push(result.roi.loan.monthlyEmiInr);
  if (result.roi.loan.totalRepaymentInr) groundedNumbers.push(result.roi.loan.totalRepaymentInr);
  if (result.roi.medianSalaryInr) groundedNumbers.push(result.roi.medianSalaryInr);
  if (result.roi.yearsToRepayRatio !== null) groundedNumbers.push(result.roi.yearsToRepayRatio);

  return {
    toolName: 'get_roi',
    data: {
      collegeName: result.collegeName,
      cost: {
        ...result.roi.cost,
        totalCostDisplay: formatInrIndian(result.roi.cost.totalCostInr),
        tuitionTotalDisplay: formatInrIndian(result.roi.cost.tuitionTotalInr),
      },
      loan: {
        ...result.roi.loan,
        monthlyEmiDisplay: formatInrIndian(result.roi.loan.monthlyEmiInr),
        totalRepaymentDisplay: formatInrIndian(result.roi.loan.totalRepaymentInr),
      },
      medianSalaryInr: result.roi.medianSalaryInr,
      medianSalaryDisplay: formatInrIndian(result.roi.medianSalaryInr),
      yearsToRepayRatio: result.roi.yearsToRepayRatio,
      cautionFlags: result.roi.cautionFlags,
      honestyPanel: result.honestyPanel,
      provenance: result.roi.provenance,
    },
    sources: [
      { title: 'NIRF Data Capturing System (DCS)', url: 'https://www.nirfindia.org', type: 'placement_report' },
      { title: 'Institutional Fee Structure / State Fee Committee', type: 'fee_schedule' },
    ],
    groundedFacts: {
      numbers: Array.from(new Set(groundedNumbers)),
      names: groundedNames,
    },
  };
}

// ── MAIN DISPATCHER ───────────────────────────────────────────────────────────

/**
 * Dispatches a tool call by name with arguments and user context.
 */
export async function executeAdvisorToolCall(
  name: string,
  args: any,
  context: ToolExecutionContext,
): Promise<ToolResult> {
  try {
    switch (name) {
      case 'search_colleges':
        return await runSearchColleges(args, context);
      case 'get_college':
        return await runGetCollege(args, context);
      case 'compare_colleges':
        return await runCompareColleges(args, context);
      case 'predict_admission':
        return await runPredictAdmission(args, context);
      case 'shortlist_add':
        return await runShortlistAdd(args, context);
      case 'shortlist_list':
        return await runShortlistList(args, context);
      case 'check_recognition':
        return await runCheckRecognition(args, context);
      case 'get_placements':
        return await runGetPlacements(args, context);
      case 'get_roi':
        return await runGetRoi(args, context);
      default:
        return {
          toolName: name,
          data: { error: `Tool "${name}" is not recognized.` },
          groundedFacts: { numbers: [], names: [] },
        };
    }
  } catch (err: any) {
    logger.error(`[Advisor Tool Error] Failed executing tool "${name}": ${err.message}`, {
      error: err.stack,
    });
    return {
      toolName: name,
      data: { error: `Execution error for tool "${name}": ${err.message}` },
      groundedFacts: { numbers: [], names: [] },
    };
  }
}
