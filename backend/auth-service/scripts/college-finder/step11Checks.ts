import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

import { selectRows, assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  assertAllowedDb('Step 11 Verification Checks');

  const seqModule = require('../../src/config/database');
  const seq = seqModule.default ?? seqModule;
  seq.options.logging = false;

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('       PART C — STEP 11 VERIFICATION CHECKS            ');
  console.log('═══════════════════════════════════════════════════════\n');

  // 1. Counts per institution_category
  console.log('1. Counts per institution_category:');
  const categoryCounts = await selectRows<{ institution_category: string; count: number }>(
    seq,
    `SELECT institution_category, count(*)::int as count 
     FROM cf_colleges 
     GROUP BY institution_category 
     ORDER BY institution_category`
  );
  console.table(categoryCounts);

  // 2. Duplicate slugs
  console.log('2. Duplicate slugs check:');
  const duplicateSlugs = await selectRows<{ slug: string; cnt: number }>(
    seq,
    `SELECT slug, count(*)::int as cnt 
     FROM cf_colleges 
     GROUP BY slug 
     HAVING count(*) > 1`
  );
  console.log(`Duplicate slugs found: ${duplicateSlugs.length}`);
  if (duplicateSlugs.length > 0) console.table(duplicateSlugs);

  // 3. Empty name or state
  console.log('\n3. Empty name or state check:');
  const emptyFields = await selectRows<{ empty_name: number; empty_state: number }>(
    seq,
    `SELECT 
       count(*) FILTER (WHERE name IS NULL OR trim(name) = '')::int as empty_name,
       count(*) FILTER (WHERE state IS NULL OR trim(state) = '')::int as empty_state
     FROM cf_colleges`
  );
  console.table(emptyFields);

  // 4. Benchmark institutions
  console.log('4. Benchmark institutions:');
  const benchmarks = await selectRows<{
    aishe_code: string;
    name: string;
    institution_category: string;
    state: string;
    district: string;
    slug: string;
  }>(
    seq,
    `SELECT aishe_code, name, institution_category, state, district, slug
     FROM cf_colleges
     WHERE (name ILIKE '%Indian Institute of Technology%Delhi%' AND institution_category = 'university')
        OR (name ILIKE '%National Institute of Technology%Warangal%' AND institution_category = 'university')
        OR (name ILIKE '%All India Institute of Medical Sciences%Delhi%' AND institution_category = 'university')
        OR (name ILIKE '%Indian Institute of Management%Ahmedabad%' AND institution_category IN ('standalone', 'university'))
        OR (name ILIKE '%Lovely Professional University%' AND institution_category = 'university')
     ORDER BY institution_category, name`
  );
  console.table(benchmarks);

  // 5. Twin institutions: (name_normalized, state) pairs with > 1 row
  console.log('5. Legitimate Twins: (name_normalized, state) pairs with > 1 row:');
  const twinSummary = await selectRows<{ total_twin_groups: number; total_twin_institutions: number }>(
    seq,
    `WITH twins AS (
       SELECT name_normalized, state, count(*) as cnt
       FROM cf_colleges
       GROUP BY name_normalized, state
       HAVING count(*) > 1
     )
     SELECT 
       count(*)::int as total_twin_groups,
       coalesce(sum(cnt), 0)::int as total_twin_institutions
     FROM twins`
  );
  console.table(twinSummary);

  console.log('\nTop 10 Twin Examples:');
  const twinExamples = await selectRows<{
    name_normalized: string;
    state: string;
    institution_count: number;
    aishe_codes: string;
    districts: string;
  }>(
    seq,
    `SELECT 
       name_normalized, 
       state, 
       count(*)::int as institution_count,
       string_agg(aishe_code, ', ' ORDER BY aishe_code) as aishe_codes,
       string_agg(distinct district, ', ') as districts
     FROM cf_colleges
     GROUP BY name_normalized, state
     HAVING count(*) > 1
     ORDER BY count(*) DESC, name_normalized
     LIMIT 10`
  );
  console.table(twinExamples);

  await seq.close();
}

main().catch(err => {
  console.error('Step 11 checks failed:', err);
  process.exit(1);
});
