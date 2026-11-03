/**
 * College Finder — EXPLAIN ANALYZE Performance Audit Script (Prompt 13)
 */

import { sequelize } from '../backend/auth-service/src/config/database';
import { selectRows } from '../backend/auth-service/src/models/college-finder/db-helpers';

async function runExplainAudit() {
  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('  College Finder — EXPLAIN ANALYZE Query Optimization Audit');
  console.log('══════════════════════════════════════════════════════════════════════\n');

  // Query 1: Faceted Search with Indexing Rule Filter
  console.log('── Query 1: Faceted Search (State + Completeness Filter + Sorting) ──');
  const q1 = `
    EXPLAIN ANALYZE
    SELECT c.id, c.name, c.slug, c.state, c.city, c.latest_nirf_rank, c.data_completeness_score
    FROM cf_colleges c
    WHERE c.status = 'active'
      AND c.state = 'Maharashtra'
      AND c.data_completeness_score >= 40
    ORDER BY c.latest_nirf_rank ASC NULLS LAST, c.data_completeness_score DESC
    LIMIT 20;
  `;
  const res1 = await selectRows<any>(sequelize, q1);
  console.log(res1.map((r: any) => r['QUERY PLAN']).join('\n'));

  // Query 2: Real Typeahead Autocomplete using name_normalized index
  console.log('\n── Query 2: Real Typeahead Autocomplete (using idx_cf_colleges_name_trgm) ──');
  const q2 = `
    EXPLAIN ANALYZE
    SELECT id, name, slug, city, state, latest_nirf_rank
    FROM cf_colleges
    WHERE status = 'active'
      AND (
        name_normalized LIKE 'iit%'
        OR similarity(name_normalized, 'iit') >= 0.30
      )
    ORDER BY (name_normalized LIKE 'iit%') DESC, latest_nirf_rank ASC NULLS LAST
    LIMIT 10;
  `;
  const res2 = await selectRows<any>(sequelize, q2);
  console.log(res2.map((r: any) => r['QUERY PLAN']).join('\n'));

  // Query 3: Cutoff Matching for College Predictor
  console.log('\n── Query 3: Cutoff Rank Range Search (cf_cutoffs with program_name_raw) ──');
  const q3 = `
    EXPLAIN ANALYZE
    SELECT college_id, program_name_raw, round, closing_rank, year
    FROM cf_cutoffs
    WHERE exam = 'JEE Main'
      AND seat_category = 'OPEN'
      AND closing_rank >= 10000
    ORDER BY year DESC, closing_rank ASC
    LIMIT 50;
  `;
  const res3 = await selectRows<any>(sequelize, q3);
  console.log(res3.map((r: any) => r['QUERY PLAN']).join('\n'));

  // Query 4: Sitemaps Indexable College Query
  console.log('\n── Query 4: Sitemaps Indexable Colleges Query ──');
  const q4 = `
    EXPLAIN ANALYZE
    SELECT slug, data_completeness_score, updated_at
    FROM cf_colleges
    WHERE status = 'active' AND data_completeness_score >= 40
    ORDER BY data_completeness_score DESC, latest_nirf_rank ASC NULLS LAST
    LIMIT 5000;
  `;
  const res4 = await selectRows<any>(sequelize, q4);
  console.log(res4.map((r: any) => r['QUERY PLAN']).join('\n'));

  console.log('\n══════════════════════════════════════════════════════════════════════');
  console.log('  EXPLAIN ANALYZE Audit Completed Successfully');
  console.log('══════════════════════════════════════════════════════════════════════\n');
  process.exit(0);
}

runExplainAudit().catch((err) => {
  console.error('Audit failed:', err);
  process.exit(1);
});
