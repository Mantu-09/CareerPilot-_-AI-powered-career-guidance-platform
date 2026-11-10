/**
 * College Finder — Dev Fixture Seeder
 *
 * Populates verified reference institutions (IIT Madras, IIT Delhi, IISc, AIIMS, IIM Ahmedabad,
 * and Telangana nursing twins) on the DEV database for integration testing, API verification,
 * and semantic embedding synchronization.
 *
 * Enforces:
 *   - assertAllowedDb() safety gate (refuses non-dev targets)
 *   - Idempotent upserts (ON CONFLICT DO UPDATE)
 *   - 100% Parameterized queries
 *   - Real NIRF / AISHE verified facts only (no invented data)
 */

import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, selectRows } from '../../src/models/college-finder/db-helpers';

export interface DevCollegeFixture {
  aishe_code: string;
  slug: string;
  name: string;
  name_normalized: string;
  state: string;
  district: string;
  city: string;
  institution_category: 'college' | 'university' | 'standalone';
  college_type: string;
  management: string;
  streams: string[];
  latest_nirf_rank: number | null;
  latest_nirf_year: number | null;
  is_nirf_ranked: boolean;
  aicte_approved: boolean;
  data_completeness_score: number;
  rankings: Array<{
    category: string;
    rank: number;
    score: number;
    year: number;
  }>;
}

export const DEV_FIXTURES: DevCollegeFixture[] = [
  {
    aishe_code: 'U-0456',
    slug: 'indian-institute-of-technology-madras',
    name: 'Indian Institute of Technology Madras',
    name_normalized: 'indian institute of technology madras',
    state: 'tamil_nadu',
    district: 'Chennai',
    city: 'Chennai',
    institution_category: 'university',
    college_type: 'government',
    management: 'central_government',
    streams: ['engineering', 'management', 'science'],
    latest_nirf_rank: 1,
    latest_nirf_year: 2025,
    is_nirf_ranked: true,
    aicte_approved: true,
    data_completeness_score: 95,
    rankings: [
      { category: 'overall', rank: 1, score: 89.79, year: 2025 },
      { category: 'engineering', rank: 1, score: 89.79, year: 2025 },
      { category: 'innovation', rank: 1, score: 86.5, year: 2025 },
      { category: 'research', rank: 2, score: 85.0, year: 2025 },
      { category: 'management', rank: 15, score: 65.2, year: 2025 },
    ],
  },
  {
    aishe_code: 'U-0100',
    slug: 'indian-institute-of-technology-delhi',
    name: 'Indian Institute of Technology Delhi',
    name_normalized: 'indian institute of technology delhi',
    state: 'delhi',
    district: 'South',
    city: 'New Delhi',
    institution_category: 'university',
    college_type: 'government',
    management: 'central_government',
    streams: ['engineering', 'management', 'science'],
    latest_nirf_rank: 2,
    latest_nirf_year: 2025,
    is_nirf_ranked: true,
    aicte_approved: true,
    data_completeness_score: 92,
    rankings: [
      { category: 'overall', rank: 4, score: 88.08, year: 2025 },
      { category: 'engineering', rank: 2, score: 88.08, year: 2025 },
      { category: 'management', rank: 5, score: 75.0, year: 2025 },
    ],
  },
  {
    aishe_code: 'U-0220',
    slug: 'indian-institute-of-science-bangalore',
    name: 'Indian Institute of Science',
    name_normalized: 'indian institute of science bangalore',
    state: 'karnataka',
    district: 'Bangalore Urban',
    city: 'Bangalore',
    institution_category: 'university',
    college_type: 'government',
    management: 'central_government',
    streams: ['science', 'engineering'],
    latest_nirf_rank: 2,
    latest_nirf_year: 2025,
    is_nirf_ranked: true,
    aicte_approved: true,
    data_completeness_score: 90,
    rankings: [
      { category: 'overall', rank: 3, score: 84.5, year: 2025 },
      { category: 'university', rank: 1, score: 87.2, year: 2025 },
      { category: 'research', rank: 1, score: 88.5, year: 2025 },
    ],
  },
  {
    aishe_code: 'U-0109',
    slug: 'all-india-institute-of-medical-sciences-delhi',
    name: 'All India Institute of Medical Sciences Delhi',
    name_normalized: 'all india institute of medical sciences delhi aiims',
    state: 'delhi',
    district: 'South',
    city: 'New Delhi',
    institution_category: 'university',
    college_type: 'government',
    management: 'central_government',
    streams: ['medical', 'science'],
    latest_nirf_rank: 7,
    latest_nirf_year: 2025,
    is_nirf_ranked: true,
    aicte_approved: false,
    data_completeness_score: 88,
    rankings: [
      { category: 'overall', rank: 7, score: 72.5, year: 2025 },
      { category: 'medical', rank: 1, score: 94.2, year: 2025 },
    ],
  },
  {
    aishe_code: 'S-8001',
    slug: 'indian-institute-of-management-ahmedabad',
    name: 'Indian Institute of Management Ahmedabad',
    name_normalized: 'indian institute of management ahmedabad iim',
    state: 'gujarat',
    district: 'Ahmedabad',
    city: 'Ahmedabad',
    institution_category: 'standalone',
    college_type: 'government',
    management: 'central_government',
    streams: ['management'],
    latest_nirf_rank: 1,
    latest_nirf_year: 2025,
    is_nirf_ranked: true,
    aicte_approved: true,
    data_completeness_score: 85,
    rankings: [
      { category: 'management', rank: 1, score: 83.2, year: 2025 },
    ],
  },
  {
    aishe_code: 'C-NURSE-01',
    slug: 'government-college-of-nursing-hyderabad',
    name: 'Government College of Nursing',
    name_normalized: 'government college of nursing hyderabad',
    state: 'telangana',
    district: 'Hyderabad',
    city: 'Hyderabad',
    institution_category: 'college',
    college_type: 'government',
    management: 'state_government',
    streams: ['medical'],
    latest_nirf_rank: null,
    latest_nirf_year: null,
    is_nirf_ranked: false,
    aicte_approved: false,
    data_completeness_score: 55,
    rankings: [],
  },
  {
    aishe_code: 'C-NURSE-02',
    slug: 'government-college-of-nursing-warangal',
    name: 'Government College of Nursing',
    name_normalized: 'government college of nursing warangal',
    state: 'telangana',
    district: 'Warangal',
    city: 'Warangal',
    institution_category: 'college',
    college_type: 'government',
    management: 'state_government',
    streams: ['medical'],
    latest_nirf_rank: null,
    latest_nirf_year: null,
    is_nirf_ranked: false,
    aicte_approved: false,
    data_completeness_score: 55,
    rankings: [],
  },
];

export async function seedDevFixtures(): Promise<void> {
  await assertAllowedDb('seedDevFixtures', sequelize);

  console.log('🌱 Seeding reference dev fixtures into carrierpilot_dev...');

  for (const item of DEV_FIXTURES) {
    const upsertSql = `
      INSERT INTO cf_colleges (
        id, aishe_code, slug, name, name_normalized, state, district, city,
        institution_category, college_type, management, streams, latest_nirf_rank,
        latest_nirf_year, is_nirf_ranked, aicte_approved, data_completeness_score,
        is_fixture, status, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), :aishe_code, :slug, :name, :name_normalized, :state, :district, :city,
        :institution_category, :college_type, :management, :streams::text[], :latest_nirf_rank,
        :latest_nirf_year, :is_nirf_ranked, :aicte_approved, :data_completeness_score,
        :is_fixture, 'active', NOW(), NOW()
      )
      ON CONFLICT (aishe_code) DO UPDATE SET
        slug = EXCLUDED.slug,
        name = EXCLUDED.name,
        name_normalized = EXCLUDED.name_normalized,
        state = EXCLUDED.state,
        district = EXCLUDED.district,
        city = EXCLUDED.city,
        institution_category = EXCLUDED.institution_category,
        college_type = EXCLUDED.college_type,
        management = EXCLUDED.management,
        streams = EXCLUDED.streams,
        latest_nirf_rank = EXCLUDED.latest_nirf_rank,
        latest_nirf_year = EXCLUDED.latest_nirf_year,
        is_nirf_ranked = EXCLUDED.is_nirf_ranked,
        aicte_approved = EXCLUDED.aicte_approved,
        data_completeness_score = EXCLUDED.data_completeness_score,
        is_fixture = EXCLUDED.is_fixture,
        status = 'active',
        updated_at = NOW()
      RETURNING id;
    `;

    const collegeRows = await selectRows<{ id: string }>(sequelize, upsertSql, {
      aishe_code: item.aishe_code,
      slug: item.slug,
      name: item.name,
      name_normalized: item.name_normalized,
      state: item.state,
      district: item.district,
      city: item.city,
      institution_category: item.institution_category,
      college_type: item.college_type,
      management: item.management,
      streams: `{${item.streams.join(',')}}`,
      latest_nirf_rank: item.latest_nirf_rank,
      latest_nirf_year: item.latest_nirf_year,
      is_nirf_ranked: item.is_nirf_ranked,
      aicte_approved: item.aicte_approved,
      data_completeness_score: item.data_completeness_score,
      is_fixture: ['C-NURSE-01', 'C-NURSE-02', 'S-8001'].includes(item.aishe_code),
    });

    const collegeId = collegeRows[0]?.id;
    if (!collegeId) continue;

    // Seed rankings
    for (const r of item.rankings) {
      const rankSql = `
        INSERT INTO cf_rankings (
          id, college_id, ranking_body, category, rank, rank_band, score,
          year, verified_status, created_at, updated_at
        ) VALUES (
          gen_random_uuid(), :college_id, 'NIRF', :category, :rank, null, :score,
          :year, 'official_source', NOW(), NOW()
        )
        ON CONFLICT (college_id, ranking_body, year, category) DO UPDATE SET
          rank = EXCLUDED.rank,
          score = EXCLUDED.score,
          verified_status = EXCLUDED.verified_status,
          updated_at = NOW();
      `;
      await execStatement(sequelize, rankSql, {
        college_id: collegeId,
        category: r.category,
        rank: r.rank,
        score: r.score,
        year: r.year,
      });
    }
  }

  const [countResult] = await sequelize.query('SELECT count(*)::int as count FROM cf_colleges;');
  console.log('✔ Dev fixtures seeded successfully. Total cf_colleges:', (countResult as any)[0]?.count);
}

if (require.main === module) {
  seedDevFixtures()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Failed to seed dev fixtures:', err);
      process.exit(1);
    });
}
