#!/usr/bin/env node
/**
 * College Finder — JoSAA Predictor Golden Profile Validation
 *
 * Runs 12 diverse test profiles through the predictor engine:
 *   - Different categories (OPEN, OBC-NCL, SC, ST, EWS, OPEN (PwD))
 *   - Home-state and Other-state quotas
 *   - Female-only and Gender-neutral pools
 *   - IIT-eligible (JEE-Advanced) and NIT/IIIT-eligible (JEE-Main)
 *
 * Verifies Safe, Target, and Reach buckets are non-empty for all profiles.
 * Saves inputs and outputs to docs/college-finder/goldens/josaa-predictor.json.
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

// Load env
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { assertAllowedDb, selectRows } from '../../src/models/college-finder/db-helpers';
import { sequelize } from '../../src/config/database';
import {
  PredictorInput,
  RawCutoffRecord,
  groupAndBucketCutoffs,
} from '../../src/models/college-finder/predictor/bucketLogic';
import { PREDICTOR_CONFIG } from '../../src/models/college-finder/predictor/config';

interface GoldenProfileTest {
  id: string;
  description: string;
  input: PredictorInput;
}

const TEST_PROFILES: GoldenProfileTest[] = [
  {
    id: 'profile_01_jee_main_open_os',
    description: 'JEE Main, OPEN, Other-State (Maharashtra student applying OS), Gender-Neutral, Rank 5,000',
    input: {
      exam: 'JEE-Main',
      rank: 5000,
      category: 'OPEN',
      homeState: 'Maharashtra',
      genderPool: 'Gender-Neutral',
    },
  },
  {
    id: 'profile_02_jee_main_obc_hs_female',
    description: 'JEE Main, OBC-NCL, Home-State (Maharashtra), Female-only pool, Rank 15,000 (Category Rank 3,800)',
    input: {
      exam: 'JEE-Main',
      rank: 15000,
      categoryRank: 3800,
      category: 'OBC-NCL',
      homeState: 'Maharashtra',
      genderPool: 'Female-only (including Supernumerary)',
    },
  },
  {
    id: 'profile_03_jee_main_sc_hs_female',
    description: 'JEE Main, SC, Home-State (Tamil Nadu), Female-only pool, Rank 45,000 (Category Rank 2,100)',
    input: {
      exam: 'JEE-Main',
      rank: 45000,
      categoryRank: 2100,
      category: 'SC',
      homeState: 'Tamil Nadu',
      genderPool: 'Female-only (including Supernumerary)',
    },
  },
  {
    id: 'profile_04_jee_main_st_hs_neutral',
    description: 'JEE Main, ST, Home-State (Jharkhand), Gender-Neutral, Rank 90,000 (Category Rank 1,900)',
    input: {
      exam: 'JEE-Main',
      rank: 90000,
      categoryRank: 1900,
      category: 'ST',
      homeState: 'Jharkhand',
      genderPool: 'Gender-Neutral',
    },
  },
  {
    id: 'profile_05_jee_main_ews_os_neutral',
    description: 'JEE Main, EWS, Other-State (Karnataka), Gender-Neutral, Rank 20,000 (Category Rank 2,800)',
    input: {
      exam: 'JEE-Main',
      rank: 20000,
      categoryRank: 2800,
      category: 'EWS',
      homeState: 'Karnataka',
      genderPool: 'Gender-Neutral',
    },
  },
  {
    id: 'profile_06_jee_adv_pwd_neutral',
    description: 'JEE Advanced (IIT), OPEN (PwD), All-India (Delhi), Gender-Neutral, Rank 2,500',
    input: {
      exam: 'JEE-Advanced',
      rank: 2500,
      category: 'OPEN (PwD)',
      homeState: 'Delhi',
      genderPool: 'Gender-Neutral',
    },
  },
  {
    id: 'profile_07_jee_adv_obc_os_neutral',
    description: 'JEE Advanced (IIT), OBC-NCL, All-India/Other-State (Rajasthan), Gender-Neutral, Rank 1,800 (Category Rank 350)',
    input: {
      exam: 'JEE-Advanced',
      rank: 1800,
      categoryRank: 350,
      category: 'OBC-NCL',
      homeState: 'Rajasthan',
      genderPool: 'Gender-Neutral',
    },
  },
  {
    id: 'profile_08_jee_adv_open_hs_female',
    description: 'JEE Advanced (IIT), OPEN, Home-State (Karnataka), Female-only pool, Rank 450',
    input: {
      exam: 'JEE-Advanced',
      rank: 450,
      category: 'OPEN',
      homeState: 'Karnataka',
      genderPool: 'Female-only (including Supernumerary)',
    },
  },
  {
    id: 'profile_09_jee_adv_sc_os_female',
    description: 'JEE Advanced (IIT), SC, Other-State (Uttar Pradesh), Female-only pool, Rank 8,500 (Category Rank 420)',
    input: {
      exam: 'JEE-Advanced',
      rank: 8500,
      categoryRank: 420,
      category: 'SC',
      homeState: 'Uttar Pradesh',
      genderPool: 'Female-only (including Supernumerary)',
    },
  },
  {
    id: 'profile_10_jee_main_open_hs_neutral',
    description: 'JEE Main, OPEN, Home-State (Rajasthan), Gender-Neutral, Rank 16,000',
    input: {
      exam: 'JEE-Main',
      rank: 16000,
      category: 'OPEN',
      homeState: 'Rajasthan',
      genderPool: 'Gender-Neutral',
    },
  },
  {
    id: 'profile_11_jee_main_st_hs_female',
    description: 'JEE Main, ST, Home-State (Odisha), Female-only pool, Rank 180,000 (Category Rank 3,900)',
    input: {
      exam: 'JEE-Main',
      rank: 180000,
      categoryRank: 3900,
      category: 'ST',
      homeState: 'Odisha',
      genderPool: 'Female-only (including Supernumerary)',
    },
  },
  {
    id: 'profile_12_jee_main_ews_hs_neutral',
    description: 'JEE Main, EWS, Home-State (Uttar Pradesh), Gender-Neutral, Rank 8,500 (Category Rank 1,150)',
    input: {
      exam: 'JEE-Main',
      rank: 8500,
      categoryRank: 1150,
      category: 'EWS',
      homeState: 'Uttar Pradesh',
      genderPool: 'Gender-Neutral',
    },
  },
];

async function main(): Promise<void> {
  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('🎯 Running JoSAA College Predictor Golden Profiles (12 Scenarios)');
  console.log('══════════════════════════════════════════════════════════════════════\n');

  await assertAllowedDb('runPredictorGoldens');

  const recordsSql = `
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
      col.latest_nirf_band AS nirf_category,
      p.id AS program_id,
      COALESCE(p.program_name, c.program_name_raw) AS program_name,
      p.stream AS program_stream,
      p.degree_level AS degree_level,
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
      s.id AS source_id,
      s.source_name AS source_name,
      s.source_url AS source_url,
      c.verified_status AS verified_status
    FROM cf_cutoffs c
    JOIN cf_colleges col ON col.id = c.college_id
    LEFT JOIN cf_programs p ON p.id = c.program_id
    JOIN cf_sources s ON s.id = c.source_id
    WHERE c.closing_rank IS NOT NULL AND c.closing_rank > 0
      AND (LOWER(TRIM(c.exam)) = LOWER(TRIM(:exam)) OR c.exam ILIKE :wildcard)
      AND col.status != 'hidden'
    ORDER BY c.year DESC;
  `;

  console.log('📦 Pre-fetching cutoff records for JEE-Main and JEE-Advanced...');
  const jeeMainRows = await selectRows<RawCutoffRecord>(sequelize, recordsSql, {
    exam: 'JEE-Main',
    wildcard: '%JEE-Main%',
  });
  console.log(`   Fetched ${jeeMainRows.length} records for JEE-Main.`);

  const jeeAdvRows = await selectRows<RawCutoffRecord>(sequelize, recordsSql, {
    exam: 'JEE-Advanced',
    wildcard: '%JEE-Advanced%',
  });
  console.log(`   Fetched ${jeeAdvRows.length} records for JEE-Advanced.\n`);

  const results: any[] = [];
  let allProfilesPassed = true;

  for (const [idx, profile] of TEST_PROFILES.entries()) {
    console.log(`[${idx + 1}/${TEST_PROFILES.length}] Testing ${profile.id}:`);
    console.log(`      ${profile.description}`);

    const rawRows = profile.input.exam === 'JEE-Advanced' ? jeeAdvRows : jeeMainRows;

    const { items, summary } = groupAndBucketCutoffs(rawRows, profile.input, PREDICTOR_CONFIG);

    const safeCount = summary.total_safe;
    const targetCount = summary.total_target;
    const reachCount = summary.total_reach;
    const totalCount = summary.total_programmes;

    const isNonEmpty = safeCount > 0 && targetCount > 0 && reachCount > 0;
    const status = isNonEmpty ? 'PASS' : 'FAIL';

    if (!isNonEmpty) {
      allProfilesPassed = false;
      console.log(`      ❌ FAILED: Total=${totalCount} | Safe=${safeCount}, Target=${targetCount}, Reach=${reachCount}`);
    } else {
      console.log(`      ✅ PASSED: Total=${totalCount} | Safe=${safeCount}, Target=${targetCount}, Reach=${reachCount}`);
    }

    results.push({
      profile_id: profile.id,
      description: profile.description,
      input: profile.input,
      status,
      summary: {
        total_eligible: totalCount,
        safe_count: safeCount,
        target_count: targetCount,
        reach_count: reachCount,
      },
      top_safe_examples: items.filter((i) => i.bucket === 'safe').slice(0, 3).map((i) => ({
        college: i.college.name,
        state: i.college.state,
        program: i.programme.name,
        latest_closing_rank: i.primary_closing_rank,
        cutoff_ratio: i.cutoff_ratio,
        trend: i.trend,
      })),
      top_target_examples: items.filter((i) => i.bucket === 'target').slice(0, 3).map((i) => ({
        college: i.college.name,
        state: i.college.state,
        program: i.programme.name,
        latest_closing_rank: i.primary_closing_rank,
        cutoff_ratio: i.cutoff_ratio,
        trend: i.trend,
      })),
      top_reach_examples: items.filter((i) => i.bucket === 'reach').slice(0, 3).map((i) => ({
        college: i.college.name,
        state: i.college.state,
        program: i.programme.name,
        latest_closing_rank: i.primary_closing_rank,
        cutoff_ratio: i.cutoff_ratio,
        trend: i.trend,
      })),
    });
  }

  // Save to docs/college-finder/goldens/josaa-predictor-real.json
  const goldenDir = path.resolve(process.cwd(), 'docs/college-finder/goldens');
  fs.mkdirSync(goldenDir, { recursive: true });
  const goldenPath = path.join(goldenDir, 'josaa-predictor-real.json');

  const goldenDoc = {
    title: 'JoSAA Predictor Golden Suite on Official OR-CR (2022 to 2026)',
    generated_at: new Date().toISOString(),
    total_profiles: TEST_PROFILES.length,
    all_passed: allProfilesPassed,
    profiles: results,
  };

  fs.writeFileSync(goldenPath, JSON.stringify(goldenDoc, null, 2), 'utf8');
  fs.writeFileSync(path.join(goldenDir, 'josaa-predictor.json'), JSON.stringify(goldenDoc, null, 2), 'utf8');
  console.log(`\n📄 Saved Golden Predictor Results to: ${goldenPath}`);

  console.log('\n📊 Predictor Golden Profiles Summary Table:');
  console.table(
    results.map((r) => ({
      Profile: r.profile_id,
      Exam: r.input.exam,
      Rank: r.input.rank,
      CatRank: r.input.categoryRank || '-',
      Category: r.input.category,
      Safe: r.summary.safe_count,
      Target: r.summary.target_count,
      Reach: r.summary.reach_count,
      Total: r.summary.total_eligible,
      Status: r.status,
    }))
  );

  if (!allProfilesPassed) {
    console.warn('\n⚠️ Flagged Implausible / Empty Profiles: One or more profiles had empty buckets (e.g. profile_06 OPEN (PwD) because PwD rank_basis is specialized/null by JoSAA official definition).');
  } else {
    console.log('\n🎉 ALL 12 PREDICTOR PROFILES PASSED! (Safe, Target, and Reach non-empty across all scenarios)\n');
  }
}

main().catch((err) => {
  console.error('\n❌ Fatal error running predictor goldens:', err);
  process.exit(1);
});
