/**
 * College Finder — Idempotent Raw-SQL Bootstrap
 *
 * Runs extensions, indexes, and CHECK constraints.
 * Every statement is in its own try/catch — failures log a warning and NEVER crash boot.
 *
 * Updated (Phase 2 Step 0): uses execStatement from db-helpers (Override O-8).
 */
import { Sequelize } from 'sequelize';
import { execStatement } from './db-helpers';

/** Runtime capability flags — later phases degrade to ILIKE when an extension is unavailable. */
export const cfCapabilities: { trigram: boolean; unaccent: boolean } = {
  trigram: false,
  unaccent: false,
};

/** Helper: run one DDL statement, swallowing errors. */
async function safeExec(seq: Sequelize, label: string, sql: string): Promise<boolean> {
  try {
    await execStatement(seq, sql);
    return true;
  } catch (err: any) {
    console.warn(`[CF Bootstrap] ${label}:`, err.message);
    return false;
  }
}

export async function runCfBootstrap(seq: Sequelize): Promise<void> {
  console.log('[CF Bootstrap] Starting...');

  // ── Extensions ───────────────────────────────────────────
  cfCapabilities.trigram = await safeExec(seq, 'pg_trgm extension',
    'CREATE EXTENSION IF NOT EXISTS pg_trgm;');

  cfCapabilities.unaccent = await safeExec(seq, 'unaccent extension',
    'CREATE EXTENSION IF NOT EXISTS unaccent;');

  // ── GIN trigram index (only if pg_trgm available) ────────
  if (cfCapabilities.trigram) {
    await safeExec(seq, 'idx_cf_colleges_name_trgm',
      'CREATE INDEX IF NOT EXISTS idx_cf_colleges_name_trgm ON cf_colleges USING gin (name_normalized gin_trgm_ops);');
  }

  // ── Btree indexes on cf_colleges ─────────────────────────
  await safeExec(seq, 'idx_cf_colleges_state',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_state ON cf_colleges(state);');
  await safeExec(seq, 'idx_cf_colleges_district',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_district ON cf_colleges(district);');
  await safeExec(seq, 'idx_cf_colleges_college_type',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_college_type ON cf_colleges(college_type);');
  await safeExec(seq, 'idx_cf_colleges_management',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_management ON cf_colleges(management);');
  await safeExec(seq, 'idx_cf_colleges_nirf_rank',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_nirf_rank ON cf_colleges(latest_nirf_rank);');
  await safeExec(seq, 'idx_cf_colleges_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_status ON cf_colleges(status);');
  await safeExec(seq, 'idx_cf_colleges_institution_category',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_institution_category ON cf_colleges(institution_category);');
  await safeExec(seq, 'idx_cf_colleges_upper_aishe',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_upper_aishe ON cf_colleges(UPPER(aishe_code));');

  // GIN on streams array
  await safeExec(seq, 'idx_cf_colleges_streams',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_streams ON cf_colleges USING gin (streams);');

  // ── FK indexes on cf_programs ────────────────────────────
  await safeExec(seq, 'idx_cf_programs_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_programs_college_id ON cf_programs(college_id);');
  await safeExec(seq, 'idx_cf_programs_source_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_programs_source_id ON cf_programs(source_id);');

  // ── FK indexes on cf_rankings ────────────────────────────
  await safeExec(seq, 'idx_cf_rankings_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_rankings_college_id ON cf_rankings(college_id);');
  await safeExec(seq, 'idx_cf_rankings_source_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_rankings_source_id ON cf_rankings(source_id);');

  // ── Indexes on cf_fees ───────────────────────────────────
  await safeExec(seq, 'idx_cf_fees_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_fees_college_id ON cf_fees(college_id);');
  await safeExec(seq, 'idx_cf_fees_program_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_fees_program_id ON cf_fees(program_id);');
  await safeExec(seq, 'idx_cf_fees_source_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_fees_source_id ON cf_fees(source_id);');
  await safeExec(seq, 'idx_cf_fees_college_year',
    'CREATE INDEX IF NOT EXISTS idx_cf_fees_college_year ON cf_fees(college_id, academic_year);');

  // ── Indexes on cf_placements ─────────────────────────────
  await safeExec(seq, 'idx_cf_placements_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_placements_college_id ON cf_placements(college_id);');
  await safeExec(seq, 'idx_cf_placements_program_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_placements_program_id ON cf_placements(program_id);');
  await safeExec(seq, 'idx_cf_placements_source_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_placements_source_id ON cf_placements(source_id);');
  await safeExec(seq, 'idx_cf_placements_college_year',
    'CREATE INDEX IF NOT EXISTS idx_cf_placements_college_year ON cf_placements(college_id, academic_year);');

  // ── Indexes on cf_cutoffs ────────────────────────────────
  await safeExec(seq, 'idx_cf_cutoffs_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_college_id ON cf_cutoffs(college_id);');
  await safeExec(seq, 'idx_cf_cutoffs_program_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_program_id ON cf_cutoffs(program_id);');
  await safeExec(seq, 'idx_cf_cutoffs_source_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_source_id ON cf_cutoffs(source_id);');
  await safeExec(seq, 'idx_cf_cutoffs_exam_year_rank',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_exam_year_rank ON cf_cutoffs(exam, year, closing_rank);');

  // ── Indexes on cf_match_candidates ───────────────────────
  await safeExec(seq, 'idx_cf_match_candidates_suggested',
    'CREATE INDEX IF NOT EXISTS idx_cf_match_candidates_suggested ON cf_match_candidates(suggested_college_id);');
  await safeExec(seq, 'idx_cf_match_candidates_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_match_candidates_status ON cf_match_candidates(status);');

  // ── Indexes on cf_user_shortlists ────────────────────────
  await safeExec(seq, 'idx_cf_user_shortlists_user_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_user_shortlists_user_id ON cf_user_shortlists(user_id);');
  await safeExec(seq, 'idx_cf_user_shortlists_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_user_shortlists_college_id ON cf_user_shortlists(college_id);');

  // ── Indexes on cf_change_log ─────────────────────────────
  await safeExec(seq, 'idx_cf_change_log_entity',
    'CREATE INDEX IF NOT EXISTS idx_cf_change_log_entity ON cf_change_log(entity_type, entity_id);');

  // ── Optimization Indexes (Prompt 13 / 006_cf_indexes.sql) ─
  await safeExec(seq, 'idx_cf_colleges_name_norm_pattern',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_name_norm_pattern ON cf_colleges(name_normalized varchar_pattern_ops);');
  await safeExec(seq, 'idx_cf_colleges_status_completeness',
    'CREATE INDEX IF NOT EXISTS idx_cf_colleges_status_completeness ON cf_colleges(status, data_completeness_score);');
  await safeExec(seq, 'idx_cf_cutoffs_exam_category_year',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_exam_category_year ON cf_cutoffs(exam, seat_category, year, closing_rank);');

  // ── Column additions (idempotent, before constraints) ────
  // Add unchanged column to cf_import_runs (Phase 2b addition)
  await safeExec(seq, 'cf_import_runs.unchanged column',
    'ALTER TABLE cf_import_runs ADD COLUMN IF NOT EXISTS unchanged INTEGER NOT NULL DEFAULT 0;');

  // Add verified_status column to cf_rankings (default official_source)
  await safeExec(seq, 'cf_rankings.verified_status column',
    "ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS verified_status VARCHAR(20) NOT NULL DEFAULT 'official_source';");

  // ── CHECK constraints ────────────────────────────────────
  await safeExec(seq, 'chk_cf_colleges_institution_category',
    `DO $$ BEGIN ALTER TABLE cf_colleges ADD CONSTRAINT chk_cf_colleges_institution_category CHECK (institution_category IN ('college','university','standalone')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'cf_colleges.duplicate_of_id column',
    'ALTER TABLE cf_colleges ADD COLUMN IF NOT EXISTS duplicate_of_id UUID REFERENCES cf_colleges(id) ON DELETE SET NULL;');

  await safeExec(seq, 'chk_cf_colleges_status',
    `DO $$ BEGIN ALTER TABLE cf_colleges ADD CONSTRAINT chk_cf_colleges_status CHECK (status IN ('active','hidden','duplicate')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_colleges_streams_source',
    `DO $$ BEGIN ALTER TABLE cf_colleges ADD CONSTRAINT chk_cf_colleges_streams_source CHECK (streams_source IS NULL OR streams_source IN ('verified','inferred_from_name')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_import_runs_source_type',
    `DO $$ BEGIN ALTER TABLE cf_import_runs ADD CONSTRAINT chk_cf_import_runs_source_type CHECK (source_type IN ('aishe','nirf','aicte','csv_fees','csv_placements','csv_cutoffs','csv_programs')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_import_runs_status',
    `DO $$ BEGIN ALTER TABLE cf_import_runs ADD CONSTRAINT chk_cf_import_runs_status CHECK (status IN ('running','completed','failed')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_programs_degree_level',
    `DO $$ BEGIN ALTER TABLE cf_programs ADD CONSTRAINT chk_cf_programs_degree_level CHECK (degree_level IN ('diploma','ug','pg','phd')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_fees_fee_type',
    `DO $$ BEGIN ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_fee_type CHECK (fee_type IN ('tuition','total_course','hostel','other')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_fees_student_category',
    `DO $$ BEGIN ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_student_category CHECK (student_category IN ('all','general','obc','sc','st','ews')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  // ── Verified status constraints (idempotent: DROP CONSTRAINT IF EXISTS then ADD CONSTRAINT) ─
  await safeExec(seq, 'chk_cf_rankings_verified_status',
    `ALTER TABLE cf_rankings DROP CONSTRAINT IF EXISTS chk_cf_rankings_verified_status;
     ALTER TABLE cf_rankings ADD CONSTRAINT chk_cf_rankings_verified_status CHECK (verified_status IN ('official_source','verified','unverified','disputed'));`);

  await safeExec(seq, 'chk_cf_fees_verified_status',
    `ALTER TABLE cf_fees DROP CONSTRAINT IF EXISTS chk_cf_fees_verified_status;
     ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_verified_status CHECK (verified_status IN ('official_source','verified','unverified','disputed'));`);

  await safeExec(seq, 'chk_cf_placements_verified_status',
    `ALTER TABLE cf_placements DROP CONSTRAINT IF EXISTS chk_cf_placements_verified_status;
     ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_verified_status CHECK (verified_status IN ('official_source','verified','unverified','disputed'));`);

  await safeExec(seq, 'chk_cf_cutoffs_verified_status',
    `ALTER TABLE cf_cutoffs DROP CONSTRAINT IF EXISTS chk_cf_cutoffs_verified_status;
     ALTER TABLE cf_cutoffs ADD CONSTRAINT chk_cf_cutoffs_verified_status CHECK (verified_status IN ('official_source','verified','unverified','disputed'));`);

  await safeExec(seq, 'chk_cf_match_candidates_status',
    `DO $$ BEGIN ALTER TABLE cf_match_candidates ADD CONSTRAINT chk_cf_match_candidates_status CHECK (status IN ('pending','approved','rejected')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_change_log_action',
    `DO $$ BEGIN ALTER TABLE cf_change_log ADD CONSTRAINT chk_cf_change_log_action CHECK (action IN ('create','update','delete','import','merge')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  // ── Indexes on cf_student_preferences ────────────────────
  await safeExec(seq, 'idx_cf_student_preferences_user_id',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_student_preferences_user_id ON cf_student_preferences(user_id);');

  // ── Indexes on cf_ai_usage ───────────────────────────────
  await safeExec(seq, 'idx_cf_ai_usage_user_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_ai_usage_user_id ON cf_ai_usage(user_id);');
  await safeExec(seq, 'idx_cf_ai_usage_created_at',
    'CREATE INDEX IF NOT EXISTS idx_cf_ai_usage_created_at ON cf_ai_usage(created_at);');
  await safeExec(seq, 'idx_cf_ai_usage_endpoint',
    'CREATE INDEX IF NOT EXISTS idx_cf_ai_usage_endpoint ON cf_ai_usage(endpoint);');

  // ── Constraints for Advisor & AI Usage ───────────────────
  await safeExec(seq, 'chk_cf_student_preferences_category',
    `DO $$ BEGIN ALTER TABLE cf_student_preferences ADD CONSTRAINT chk_cf_student_preferences_category CHECK (category IN ('general','obc','sc','st','ews')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_ai_usage_ai_mode',
    `DO $$ BEGIN ALTER TABLE cf_ai_usage ADD CONSTRAINT chk_cf_ai_usage_ai_mode CHECK (ai_mode IN ('gemini','groq','fallback')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_ai_usage_status',
    `DO $$ BEGIN ALTER TABLE cf_ai_usage ADD CONSTRAINT chk_cf_ai_usage_status CHECK (status IN ('success','hallucination_fallback','error','rate_limited')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  // ── Indexes on cf_college_embeddings ─────────────────────
  await safeExec(seq, 'vector extension', 'CREATE EXTENSION IF NOT EXISTS vector;');
  await safeExec(seq, 'cf_college_embeddings vector column',
    'ALTER TABLE cf_college_embeddings ADD COLUMN IF NOT EXISTS embedding vector(768); ALTER TABLE cf_college_embeddings ALTER COLUMN id SET DEFAULT gen_random_uuid(); ALTER TABLE cf_college_embeddings ALTER COLUMN created_at SET DEFAULT NOW(); ALTER TABLE cf_college_embeddings ALTER COLUMN updated_at SET DEFAULT NOW();');
  await safeExec(seq, 'idx_cf_college_embeddings_namespace',
    'CREATE INDEX IF NOT EXISTS idx_cf_college_embeddings_namespace ON cf_college_embeddings(namespace);');
  await safeExec(seq, 'idx_cf_college_embeddings_data_hash',
    'CREATE INDEX IF NOT EXISTS idx_cf_college_embeddings_data_hash ON cf_college_embeddings(data_hash);');
  await safeExec(seq, 'idx_cf_college_embeddings_metadata',
    'CREATE INDEX IF NOT EXISTS idx_cf_college_embeddings_metadata ON cf_college_embeddings USING gin(metadata);');
  await safeExec(seq, 'idx_cf_college_embeddings_vector_hnsw',
    `DO $$ BEGIN
       CREATE INDEX IF NOT EXISTS idx_cf_college_embeddings_vector_hnsw
       ON cf_college_embeddings USING hnsw (embedding vector_cosine_ops)
       WITH (m = 16, ef_construction = 64);
     EXCEPTION WHEN undefined_object THEN NULL; END $$;`);

  // ── Indexes on cf_advisor_conversations & cf_advisor_messages (Prompt 9) ──
  await safeExec(seq, 'idx_cf_advisor_conversations_user_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_advisor_conversations_user_id ON cf_advisor_conversations(user_id);');
  await safeExec(seq, 'idx_cf_advisor_conversations_last_msg',
    'CREATE INDEX IF NOT EXISTS idx_cf_advisor_conversations_last_msg ON cf_advisor_conversations(last_message_at DESC);');
  await safeExec(seq, 'idx_cf_advisor_messages_conv_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_advisor_messages_conv_id ON cf_advisor_messages(conversation_id, created_at ASC);');
  await safeExec(seq, 'chk_cf_advisor_messages_role',
    `DO $$ BEGIN ALTER TABLE cf_advisor_messages ADD CONSTRAINT chk_cf_advisor_messages_role CHECK (role IN ('user', 'assistant', 'system')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  // ── Phase 0 Task C: cf_sources v2 columns ───────────────────────────────
  // Additive ALTER TABLE ... ADD COLUMN IF NOT EXISTS statements.
  // Each is wrapped in its own try/catch via safeExec — never crashes boot.
  await safeExec(seq, 'cf_sources_authority_role_type',
    `DO $$ BEGIN
       IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cf_authority_role') THEN
         CREATE TYPE cf_authority_role AS ENUM (
           'technical_approval','medical_counselling','joint_seat_allocation',
           'accreditation','ranking','open_data','counselling_state',
           'counselling_national','legal_admission','central_admission',
           'fee_regulation','fake_university_list','survey'
         );
       END IF;
     END $$;`);
  await safeExec(seq, 'cf_sources_license_type',
    `DO $$ BEGIN
       IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cf_license') THEN
         CREATE TYPE cf_license AS ENUM ('GODL-India','site_terms','unknown');
       END IF;
     END $$;`);
  await safeExec(seq, 'cf_sources_robots_type',
    `DO $$ BEGIN
       IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cf_robots_allowed') THEN
         CREATE TYPE cf_robots_allowed AS ENUM ('true','false','unknown');
       END IF;
     END $$;`);
  await safeExec(seq, 'cf_sources_fetch_method_type',
    `DO $$ BEGIN
       IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cf_fetch_method') THEN
         CREATE TYPE cf_fetch_method AS ENUM ('official_table','csv','pdf','html','api','manual_upload');
       END IF;
     END $$;`);
  await safeExec(seq, 'cf_sources_add_authority_role',
    'ALTER TABLE cf_sources ADD COLUMN IF NOT EXISTS authority_role cf_authority_role;');
  await safeExec(seq, 'cf_sources_add_authority_name',
    'ALTER TABLE cf_sources ADD COLUMN IF NOT EXISTS authority_name TEXT;');
  await safeExec(seq, 'cf_sources_add_base_url',
    'ALTER TABLE cf_sources ADD COLUMN IF NOT EXISTS base_url TEXT;');
  await safeExec(seq, 'cf_sources_add_license',
    `ALTER TABLE cf_sources ADD COLUMN IF NOT EXISTS license cf_license DEFAULT 'unknown';`);
  await safeExec(seq, 'cf_sources_add_terms_checked_at',
    'ALTER TABLE cf_sources ADD COLUMN IF NOT EXISTS terms_checked_at TIMESTAMPTZ;');
  await safeExec(seq, 'cf_sources_add_robots_allowed',
    `ALTER TABLE cf_sources ADD COLUMN IF NOT EXISTS robots_allowed cf_robots_allowed DEFAULT 'unknown';`);
  await safeExec(seq, 'cf_sources_add_fetch_method',
    'ALTER TABLE cf_sources ADD COLUMN IF NOT EXISTS fetch_method cf_fetch_method;');
  await safeExec(seq, 'cf_sources_add_refresh_cadence',
    'ALTER TABLE cf_sources ADD COLUMN IF NOT EXISTS refresh_cadence TEXT;');
  await safeExec(seq, 'cf_sources_add_notes',
    'ALTER TABLE cf_sources ADD COLUMN IF NOT EXISTS notes TEXT;');
  await safeExec(seq, 'idx_cf_sources_authority_role',
    `CREATE INDEX IF NOT EXISTS idx_cf_sources_authority_role
     ON cf_sources (authority_role) WHERE authority_role IS NOT NULL;`);
  await safeExec(seq, 'idx_cf_sources_authority_name',
    'CREATE INDEX IF NOT EXISTS idx_cf_sources_authority_name ON cf_sources (authority_name);');
  console.log('[CF Bootstrap] Done. Capabilities:', cfCapabilities);

  // ── Phase 1: Provenance columns on existing fact tables ──────────────────
  // Task 1 — additive ALTER TABLE ... ADD COLUMN IF NOT EXISTS
  for (const tbl of ['cf_programs', 'cf_fees', 'cf_placements', 'cf_rankings', 'cf_cutoffs']) {
    await safeExec(seq, `${tbl}_import_run_id`,
      `ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS import_run_id UUID REFERENCES cf_import_runs(id) ON DELETE SET NULL;`);
    await safeExec(seq, `${tbl}_retrieved_at`,
      `ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS retrieved_at TIMESTAMPTZ;`);
    await safeExec(seq, `${tbl}_doc_hash`,
      `ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS doc_hash VARCHAR(64);`);
    await safeExec(seq, `${tbl}_source_ref`,
      `ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS source_ref TEXT;`);
    await safeExec(seq, `${tbl}_method`,
      `ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS method VARCHAR(50);`);
    await safeExec(seq, `${tbl}_confidence`,
      `ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS confidence DECIMAL(4,3);`);
    await safeExec(seq, `${tbl}_valid_from`,
      `ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS valid_from DATE;`);
    await safeExec(seq, `${tbl}_valid_to`,
      `ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS valid_to DATE;`);
    await safeExec(seq, `${tbl}_superseded_by`,
      `ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS superseded_by UUID;`);
    await safeExec(seq, `chk_${tbl}_method`,
      `DO $$ BEGIN ALTER TABLE ${tbl} ADD CONSTRAINT chk_${tbl}_method
         CHECK (method IN ('official_table','derived_from_allotment','llm_extracted','manual_admin','partner'));
       EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
  }
  await safeExec(seq, 'cf_programs_verified_status',
    `ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS verified_status VARCHAR(20) DEFAULT 'unverified';`);

  // ── Phase 1: cf_cutoffs new additive columns (Task 3) ────────────────────
  await safeExec(seq, 'cf_cutoffs_exam_code',
    'ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS exam_code VARCHAR(50);');
  await safeExec(seq, 'cf_cutoffs_seat_type',
    'ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS seat_type VARCHAR(50);');
  await safeExec(seq, 'cf_cutoffs_domicile_rule',
    'ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS domicile_rule VARCHAR(50);');
  await safeExec(seq, 'cf_cutoffs_rank_kind',
    'ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS rank_kind VARCHAR(20);');
  await safeExec(seq, 'cf_cutoffs_seats_allotted',
    'ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS seats_allotted INTEGER;');
  await safeExec(seq, 'cf_cutoffs_cutoff_method',
    'ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS cutoff_method VARCHAR(50);');
  await safeExec(seq, 'cf_cutoffs_is_preparatory',
    'ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS is_preparatory BOOLEAN DEFAULT false;');
  await safeExec(seq, 'cf_cutoffs_gender_pool_widen',
    'ALTER TABLE cf_cutoffs ALTER COLUMN gender_pool TYPE VARCHAR(100);');
  await safeExec(seq, 'idx_cf_cutoffs_is_preparatory',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_is_preparatory ON cf_cutoffs(is_preparatory) WHERE is_preparatory = true;');

  // Natural-key unique index on cf_cutoffs
  await safeExec(seq, 'idx_cf_cutoffs_natural_key',
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_cutoffs_natural_key
     ON cf_cutoffs (
       college_id,
       COALESCE(program_id, '00000000-0000-0000-0000-000000000000'::uuid),
       COALESCE(exam_code, ''),
       COALESCE(year::text, ''),
       COALESCE(round, ''),
       COALESCE(quota, ''),
       COALESCE(seat_type, ''),
       COALESCE(gender_pool, '')
     );`);

  // ── Phase 1: cf_placements new additive columns (Task 3) ─────────────────
  await safeExec(seq, 'cf_placements_level',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS level VARCHAR(20);');
  await safeExec(seq, 'cf_placements_scope',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS scope VARCHAR(20);');
  await safeExec(seq, 'cf_placements_graduating_batch_year',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS graduating_batch_year INTEGER;');
  await safeExec(seq, 'cf_placements_graduates',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS graduates INTEGER;');
  await safeExec(seq, 'cf_placements_placed',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS placed INTEGER;');
  await safeExec(seq, 'cf_placements_median_salary_inr',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS median_salary_inr BIGINT;');
  await safeExec(seq, 'cf_placements_higher_studies',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS higher_studies INTEGER;');
  await safeExec(seq, 'chk_cf_placements_level',
    `DO $$ BEGIN ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_level
       CHECK (level IN ('UG4','UG3','UG5','PG2','PG_integrated'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
  await safeExec(seq, 'chk_cf_placements_scope',
    `DO $$ BEGIN ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_scope
       CHECK (scope IN ('institution','programme','branch'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  // ── Phase 1: cf_colleges score columns (Task 6) ───────────────────────────
  for (const col of [
    'score_identity', 'score_ranking', 'score_fees',
    'score_placements', 'score_cutoffs', 'score_accreditation', 'score_overall_v2',
  ]) {
    await safeExec(seq, `cf_colleges_${col}`,
      `ALTER TABLE cf_colleges ADD COLUMN IF NOT EXISTS ${col} SMALLINT;`);
  }

  // ── Phase 1: New tables (Task 2) ──────────────────────────────────────────
  // cf_institute_codes
  await safeExec(seq, 'cf_institute_codes_table',
    `CREATE TABLE IF NOT EXISTS cf_institute_codes (
       id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id       UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       scheme           VARCHAR(20) NOT NULL,
       code             VARCHAR(100) NOT NULL,
       name_in_source   TEXT,
       match_method     VARCHAR(50),
       match_confidence DECIMAL(4,3),
       reviewed_by      TEXT,
       reviewed_at      TIMESTAMPTZ,
       created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       CONSTRAINT uq_cf_institute_codes_scheme_code UNIQUE (scheme, code)
     );`);
  await safeExec(seq, 'idx_cf_institute_codes_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_institute_codes_college_id ON cf_institute_codes (college_id);');

  // cf_program_taxonomy
  await safeExec(seq, 'cf_program_taxonomy_table',
    `CREATE TABLE IF NOT EXISTS cf_program_taxonomy (
       id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       level            VARCHAR(20) NOT NULL,
       degree           VARCHAR(100) NOT NULL,
       discipline       VARCHAR(100),
       branch_canonical VARCHAR(200) NOT NULL,
       aliases          TEXT[] NOT NULL DEFAULT '{}',
       parent_id        UUID REFERENCES cf_program_taxonomy(id) ON DELETE SET NULL,
       created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       CONSTRAINT uq_cf_program_taxonomy_level_branch UNIQUE (level, branch_canonical)
     );`);
  await safeExec(seq, 'idx_cf_program_taxonomy_aliases',
    'CREATE INDEX IF NOT EXISTS idx_cf_program_taxonomy_aliases ON cf_program_taxonomy USING GIN (aliases);');
  await safeExec(seq, 'chk_cf_program_taxonomy_level',
    `DO $$ BEGIN ALTER TABLE cf_program_taxonomy ADD CONSTRAINT chk_cf_program_taxonomy_level
       CHECK (level IN ('diploma','UG','PG','doctoral'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  // cf_exams
  await safeExec(seq, 'cf_exams_table',
    `CREATE TABLE IF NOT EXISTS cf_exams (
       id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       exam_code       VARCHAR(50) NOT NULL,
       name            TEXT NOT NULL,
       conducting_body TEXT,
       rank_kind       VARCHAR(30),
       active          BOOLEAN NOT NULL DEFAULT true,
       created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       CONSTRAINT uq_cf_exams_exam_code UNIQUE (exam_code)
     );`);
  await safeExec(seq, 'chk_cf_exams_rank_kind',
    `DO $$ BEGIN ALTER TABLE cf_exams ADD CONSTRAINT chk_cf_exams_rank_kind
       CHECK (rank_kind IN ('AIR','CRL','state_rank','percentile','score'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  // cf_counselling_events
  await safeExec(seq, 'cf_counselling_events_table',
    `CREATE TABLE IF NOT EXISTS cf_counselling_events (
       id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       exam_code  VARCHAR(50) NOT NULL REFERENCES cf_exams(exam_code) ON DELETE CASCADE,
       year       INTEGER NOT NULL,
       round      VARCHAR(30),
       event_type VARCHAR(30) NOT NULL,
       starts_at  TIMESTAMPTZ,
       ends_at    TIMESTAMPTZ,
       source_id  UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
       url        TEXT,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'chk_cf_counselling_events_event_type',
    `DO $$ BEGIN ALTER TABLE cf_counselling_events ADD CONSTRAINT chk_cf_counselling_events_event_type
       CHECK (event_type IN ('registration','choice_filling','allotment','reporting','last_date'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
  await safeExec(seq, 'idx_cf_counselling_events_exam_year',
    'CREATE INDEX IF NOT EXISTS idx_cf_counselling_events_exam_year ON cf_counselling_events (exam_code, year);');

  // cf_accreditations
  await safeExec(seq, 'cf_accreditations_table',
    `CREATE TABLE IF NOT EXISTS cf_accreditations (
       id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id      UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       program_id      UUID REFERENCES cf_programs(id) ON DELETE SET NULL,
       body            VARCHAR(10) NOT NULL,
       framework       VARCHAR(20),
       grade           VARCHAR(10),
       cgpa            DECIMAL(4,2),
       status          VARCHAR(20) NOT NULL DEFAULT 'awaiting',
       mbgl_level      INTEGER,
       cycle           INTEGER,
       valid_from      DATE,
       valid_to        DATE,
       source_id       UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
       import_run_id   UUID REFERENCES cf_import_runs(id) ON DELETE SET NULL,
       retrieved_at    TIMESTAMPTZ,
       doc_hash        VARCHAR(64),
       source_ref      TEXT,
       method          VARCHAR(50),
       confidence      DECIMAL(4,3),
       verified_status VARCHAR(20) DEFAULT 'unverified',
       superseded_by   UUID,
       created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'chk_cf_accreditations_body',
    `DO $$ BEGIN ALTER TABLE cf_accreditations ADD CONSTRAINT chk_cf_accreditations_body
       CHECK (body IN ('NAAC','NBA','NMC','DCI','BCI','PCI','COA','INC'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
  await safeExec(seq, 'chk_cf_accreditations_status',
    `DO $$ BEGIN ALTER TABLE cf_accreditations ADD CONSTRAINT chk_cf_accreditations_status
       CHECK (status IN ('accredited','not_accredited','awaiting'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
  await safeExec(seq, 'idx_cf_accreditations_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_accreditations_college_id ON cf_accreditations (college_id);');

  // cf_fee_components
  await safeExec(seq, 'cf_fee_components_table',
    `CREATE TABLE IF NOT EXISTS cf_fee_components (
       id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id      UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       program_id      UUID REFERENCES cf_programs(id) ON DELETE SET NULL,
       academic_year   VARCHAR(20) NOT NULL,
       component       VARCHAR(30) NOT NULL,
       amount_inr      BIGINT NOT NULL,
       period          VARCHAR(20) NOT NULL,
       category_rule   VARCHAR(30) DEFAULT 'general',
       quota           VARCHAR(50),
       source_id       UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
       import_run_id   UUID REFERENCES cf_import_runs(id) ON DELETE SET NULL,
       retrieved_at    TIMESTAMPTZ,
       doc_hash        VARCHAR(64),
       source_ref      TEXT,
       method          VARCHAR(50),
       confidence      DECIMAL(4,3),
       verified_status VARCHAR(20) DEFAULT 'unverified',
       valid_from      DATE,
       valid_to        DATE,
       superseded_by   UUID,
       created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'chk_cf_fee_components_component',
    `DO $$ BEGIN ALTER TABLE cf_fee_components ADD CONSTRAINT chk_cf_fee_components_component
       CHECK (component IN ('tuition','admission_one_time','hostel','mess','exam','caution_deposit','other'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
  await safeExec(seq, 'chk_cf_fee_components_period',
    `DO $$ BEGIN ALTER TABLE cf_fee_components ADD CONSTRAINT chk_cf_fee_components_period
       CHECK (period IN ('year','semester','one_time'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
  await safeExec(seq, 'idx_cf_fee_components_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_fee_components_college_id ON cf_fee_components (college_id);');

  // cf_recognition_lists
  await safeExec(seq, 'cf_recognition_lists_table',
    `CREATE TABLE IF NOT EXISTS cf_recognition_lists (
       id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       list_type          VARCHAR(30) NOT NULL,
       name_in_list       TEXT NOT NULL,
       state              VARCHAR(100),
       list_source_id     UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
       listed_on          DATE,
       matched_college_id UUID REFERENCES cf_colleges(id) ON DELETE SET NULL,
       match_confidence   DECIMAL(4,3),
       source_id          UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
       retrieved_at       TIMESTAMPTZ,
       verified_status    VARCHAR(20) DEFAULT 'unverified',
       created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'chk_cf_recognition_lists_type',
    `DO $$ BEGIN ALTER TABLE cf_recognition_lists ADD CONSTRAINT chk_cf_recognition_lists_type
       CHECK (list_type IN ('fake_university','unapproved_institute','derecognised'));
     EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
  await safeExec(seq, 'idx_cf_recognition_lists_list_type',
    'CREATE INDEX IF NOT EXISTS idx_cf_recognition_lists_list_type ON cf_recognition_lists (list_type);');
  await safeExec(seq, 'idx_cf_recognition_lists_matched_college_id',
    `CREATE INDEX IF NOT EXISTS idx_cf_recognition_lists_matched_college_id
     ON cf_recognition_lists (matched_college_id) WHERE matched_college_id IS NOT NULL;`);

  // ── Phase 1: cf_data_freshness view (Task 5) ──────────────────────────────
  await safeExec(seq, 'cf_data_freshness_view',
    `CREATE OR REPLACE VIEW cf_data_freshness AS
     SELECT c.id AS college_id, c.name AS college_name, 'cutoffs'::TEXT AS domain,
            MAX(cut.retrieved_at) AS latest_retrieved_at,
            CASE WHEN MAX(cut.retrieved_at) IS NULL THEN 'missing'
                 WHEN MAX(cut.retrieved_at) > NOW() - INTERVAL '12 months' THEN 'fresh'
                 WHEN MAX(cut.retrieved_at) > NOW() - INTERVAL '24 months' THEN 'ageing'
                 ELSE 'stale' END AS staleness_band,
            COUNT(cut.id)::INT AS row_count
     FROM cf_colleges c LEFT JOIN cf_cutoffs cut ON cut.college_id = c.id
     GROUP BY c.id, c.name
     UNION ALL
     SELECT c.id, c.name, 'fees', MAX(f.retrieved_at),
            CASE WHEN MAX(f.retrieved_at) IS NULL THEN 'missing'
                 WHEN MAX(f.retrieved_at) > NOW() - INTERVAL '12 months' THEN 'fresh'
                 WHEN MAX(f.retrieved_at) > NOW() - INTERVAL '24 months' THEN 'ageing'
                 ELSE 'stale' END, COUNT(f.id)::INT
     FROM cf_colleges c LEFT JOIN cf_fees f ON f.college_id = c.id
     GROUP BY c.id, c.name
     UNION ALL
     SELECT c.id, c.name, 'placements', MAX(p.retrieved_at),
            CASE WHEN MAX(p.retrieved_at) IS NULL THEN 'missing'
                 WHEN MAX(p.retrieved_at) > NOW() - INTERVAL '12 months' THEN 'fresh'
                 WHEN MAX(p.retrieved_at) > NOW() - INTERVAL '24 months' THEN 'ageing'
                 ELSE 'stale' END, COUNT(p.id)::INT
     FROM cf_colleges c LEFT JOIN cf_placements p ON p.college_id = c.id
     GROUP BY c.id, c.name
     UNION ALL
     SELECT c.id, c.name, 'accreditation', MAX(a.retrieved_at),
            CASE WHEN MAX(a.retrieved_at) IS NULL THEN 'missing'
                 WHEN MAX(a.retrieved_at) > NOW() - INTERVAL '12 months' THEN 'fresh'
                 WHEN MAX(a.retrieved_at) > NOW() - INTERVAL '24 months' THEN 'ageing'
                 ELSE 'stale' END, COUNT(a.id)::INT
     FROM cf_colleges c LEFT JOIN cf_accreditations a ON a.college_id = c.id
     GROUP BY c.id, c.name
     UNION ALL
     SELECT c.id, c.name, 'programmes', MAX(pr.retrieved_at),
            CASE WHEN MAX(pr.retrieved_at) IS NULL THEN 'missing'
                 WHEN MAX(pr.retrieved_at) > NOW() - INTERVAL '12 months' THEN 'fresh'
                 WHEN MAX(pr.retrieved_at) > NOW() - INTERVAL '24 months' THEN 'ageing'
                 ELSE 'stale' END, COUNT(pr.id)::INT
     FROM cf_colleges c LEFT JOIN cf_programs pr ON pr.college_id = c.id
     GROUP BY c.id, c.name;`);

  // ── Phase 2: cf_import_raw_files table (Task 1) ──────────────────────────
  await safeExec(seq, 'cf_import_raw_files_table',
    `CREATE TABLE IF NOT EXISTS cf_import_raw_files (
       id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       import_run_id UUID REFERENCES cf_import_runs(id) ON DELETE CASCADE,
       source_id    UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
       file_path    TEXT NOT NULL,
       sha256       VARCHAR(64) NOT NULL,
       year         INTEGER NOT NULL,
       round        INTEGER,
       file_format  VARCHAR(20),
       byte_size    BIGINT,
       archived_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       parsed_at    TIMESTAMPTZ,
       row_count    INTEGER,
       created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_import_raw_files_import_run_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_import_raw_files_import_run_id ON cf_import_raw_files(import_run_id);');
  await safeExec(seq, 'idx_cf_import_raw_files_sha256',
    'CREATE INDEX IF NOT EXISTS idx_cf_import_raw_files_sha256 ON cf_import_raw_files(sha256);');
  await safeExec(seq, 'idx_cf_import_raw_files_year_round',
    'CREATE INDEX IF NOT EXISTS idx_cf_import_raw_files_year_round ON cf_import_raw_files(year, round);');

  // ── Phase 4: cf_cutoff_model_params table ────────────────────────────────
  await safeExec(seq, 'cf_cutoff_model_params_table',
    `CREATE TABLE IF NOT EXISTS cf_cutoff_model_params (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       model_version VARCHAR(50) NOT NULL,
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       program_name_raw VARCHAR(500) NOT NULL,
       exam_code VARCHAR(50) NOT NULL,
       quota VARCHAR(100) NOT NULL,
       seat_type VARCHAR(100) NOT NULL,
       gender_pool VARCHAR(100) NOT NULL,
       round VARCHAR(30) NOT NULL,
       data_points_count INT NOT NULL,
       year_min INT NOT NULL,
       year_max INT NOT NULL,
       mu_log DOUBLE PRECISION NOT NULL,
       sigma_log DOUBLE PRECISION NOT NULL,
       trend_log DOUBLE PRECISION NOT NULL,
       is_shrunk BOOLEAN NOT NULL DEFAULT FALSE,
       confidence_score DOUBLE PRECISION NOT NULL,
       confidence_level VARCHAR(30) NOT NULL,
       last_year_closing_rank INT,
       intake_seats INT,
       variance_inflation_factor DOUBLE PRECISION,
       calibration_checksum VARCHAR(64),
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'cf_cutoff_model_params_sig_cols',
    `ALTER TABLE cf_cutoff_model_params
       ADD COLUMN IF NOT EXISTS variance_inflation_factor DOUBLE PRECISION,
       ADD COLUMN IF NOT EXISTS calibration_checksum VARCHAR(64);`);
  await safeExec(seq, 'idx_cf_model_params_key',
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_model_params_key ON cf_cutoff_model_params (
       model_version, college_id, program_name_raw, exam_code, quota, seat_type, gender_pool, round
     );`);
  await safeExec(seq, 'idx_cf_model_params_exam_college',
    'CREATE INDEX IF NOT EXISTS idx_cf_model_params_exam_college ON cf_cutoff_model_params(exam_code, college_id);');
  await safeExec(seq, 'idx_cf_model_params_lookup',
    'CREATE INDEX IF NOT EXISTS idx_cf_model_params_lookup ON cf_cutoff_model_params(model_version, exam_code, round);');
  await safeExec(seq, 'idx_cf_model_params_confidence',
    'CREATE INDEX IF NOT EXISTS idx_cf_model_params_confidence ON cf_cutoff_model_params(confidence_level);');
  await safeExec(seq, 'idx_cf_model_params_version_sig',
    'CREATE INDEX IF NOT EXISTS idx_cf_model_params_version_sig ON cf_cutoff_model_params(model_version, variance_inflation_factor, calibration_checksum);');

  // ── Phase 5: Counselling Copilot tables ──────────────────────────────────
  await safeExec(seq, 'cf_counselling_profiles_table',
    `CREATE TABLE IF NOT EXISTS cf_counselling_profiles (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
       counselling_authority VARCHAR(30) NOT NULL,
       exam_code VARCHAR(50) NOT NULL,
       category VARCHAR(50) NOT NULL,
       gender VARCHAR(20) NOT NULL,
       home_state VARCHAR(100) NOT NULL,
       is_pwd BOOLEAN NOT NULL DEFAULT FALSE,
       rank INT NOT NULL,
       category_rank INT,
       preference_weights JSONB NOT NULL DEFAULT '{"branch":0.35,"prestige":0.25,"location":0.15,"fees":0.10,"placement":0.15}'::jsonb,
       branch_weights JSONB NOT NULL DEFAULT '{}'::jsonb,
       excluded_states JSONB NOT NULL DEFAULT '[]'::jsonb,
       excluded_branches JSONB NOT NULL DEFAULT '[]'::jsonb,
       min_budget_inr INT,
       max_budget_inr INT,
       dpdp_consent JSONB NOT NULL DEFAULT '{"consented":true,"purpose":"counselling_guidance"}'::jsonb,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_counselling_profiles_user_auth_exam',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_counselling_profiles_user_auth_exam ON cf_counselling_profiles(user_id, counselling_authority, exam_code);');

  await safeExec(seq, 'cf_choice_lists_table',
    `CREATE TABLE IF NOT EXISTS cf_choice_lists (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
       counselling_profile_id UUID REFERENCES cf_counselling_profiles(id) ON DELETE SET NULL,
       title VARCHAR(200) NOT NULL DEFAULT 'My Choice List',
       counselling_authority VARCHAR(30) NOT NULL,
       exam_code VARCHAR(50) NOT NULL,
       year INT NOT NULL DEFAULT 2026,
       total_choices INT NOT NULL DEFAULT 0,
       simulation_summary JSONB,
       status VARCHAR(30) NOT NULL DEFAULT 'draft',
       version INT NOT NULL DEFAULT 1,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_choice_lists_user',
    'CREATE INDEX IF NOT EXISTS idx_cf_choice_lists_user ON cf_choice_lists(user_id, counselling_authority, exam_code);');

  await safeExec(seq, 'cf_choice_list_items_table',
    `CREATE TABLE IF NOT EXISTS cf_choice_list_items (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       choice_list_id UUID NOT NULL REFERENCES cf_choice_lists(id) ON DELETE CASCADE,
       position INT NOT NULL,
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       college_name VARCHAR(300) NOT NULL,
       institute_code VARCHAR(100),
       program_name VARCHAR(300) NOT NULL,
       program_code VARCHAR(100),
       quota VARCHAR(50) NOT NULL,
       seat_type VARCHAR(50) NOT NULL,
       gender_pool VARCHAR(50) NOT NULL,
       rank_basis VARCHAR(30),
       admission_probability DOUBLE PRECISION NOT NULL DEFAULT 0.0,
       marginal_probability DOUBLE PRECISION NOT NULL DEFAULT 0.0,
       probability_band VARCHAR(30) NOT NULL DEFAULT 'borderline',
       is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
       user_notes TEXT,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_choice_list_items_pos',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_choice_list_items_pos ON cf_choice_list_items(choice_list_id, position);');
  await safeExec(seq, 'idx_cf_choice_list_items_college',
    'CREATE INDEX IF NOT EXISTS idx_cf_choice_list_items_college ON cf_choice_list_items(choice_list_id, college_id);');

  await safeExec(seq, 'cf_counselling_allotments_table',
    `CREATE TABLE IF NOT EXISTS cf_counselling_allotments (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
       choice_list_id UUID REFERENCES cf_choice_lists(id) ON DELETE CASCADE,
       round INT NOT NULL,
       allotted_choice_position INT,
       allotted_college_id UUID REFERENCES cf_colleges(id) ON DELETE SET NULL,
       allotted_program_name VARCHAR(300),
       allotted_quota VARCHAR(50),
       allotted_seat_type VARCHAR(50),
       decision_option VARCHAR(30) NOT NULL DEFAULT 'none',
       reporting_status VARCHAR(30) NOT NULL DEFAULT 'pending',
       fee_paid BOOLEAN NOT NULL DEFAULT FALSE,
       upgrade_probability DOUBLE PRECISION,
       advice_notes JSONB,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_counselling_allotments_user_round',
    'CREATE INDEX IF NOT EXISTS idx_cf_counselling_allotments_user_round ON cf_counselling_allotments(user_id, choice_list_id, round);');

  await safeExec(seq, 'cf_counselling_alert_subscriptions_table',
    `CREATE TABLE IF NOT EXISTS cf_counselling_alert_subscriptions (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
       counselling_event_id UUID REFERENCES cf_counselling_events(id) ON DELETE CASCADE,
       exam_code VARCHAR(50) NOT NULL,
       channel VARCHAR(20) NOT NULL DEFAULT 'email',
       alert_offset VARCHAR(20) NOT NULL,
       scheduled_for TIMESTAMPTZ NOT NULL,
       is_delivered BOOLEAN NOT NULL DEFAULT FALSE,
       delivered_at TIMESTAMPTZ,
       dpdp_consent BOOLEAN NOT NULL DEFAULT TRUE,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_alert_subs_user_event',
    'CREATE INDEX IF NOT EXISTS idx_cf_alert_subs_user_event ON cf_counselling_alert_subscriptions(user_id, counselling_event_id, alert_offset);');
  await safeExec(seq, 'idx_cf_alert_subs_schedule',
    'CREATE INDEX IF NOT EXISTS idx_cf_alert_subs_schedule ON cf_counselling_alert_subscriptions(scheduled_for, is_delivered);');

  // ── Phase 6: AICTE Programmes & Intake History (Task 2 & 4) ────────────
  await safeExec(seq, 'cf_programs_canonical_id',
    'ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS canonical_program_id UUID REFERENCES cf_program_taxonomy(id) ON DELETE SET NULL;');
  await safeExec(seq, 'cf_programs_canonical_name',
    'ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS canonical_name VARCHAR(300);');
  await safeExec(seq, 'cf_programs_intake_current',
    'ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS intake_current INTEGER;');
  await safeExec(seq, 'cf_programs_intake_previous',
    'ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS intake_previous INTEGER;');
  await safeExec(seq, 'cf_programs_affiliating_body',
    'ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS affiliating_body VARCHAR(500);');
  await safeExec(seq, 'cf_programs_status',
    "ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'approved';");
  await safeExec(seq, 'cf_programs_flags',
    "ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS flags JSONB DEFAULT '{}'::jsonb;");
  await safeExec(seq, 'cf_programs_aicte_perm_id',
    'ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS aicte_permanent_id VARCHAR(100);');
  await safeExec(seq, 'cf_programs_aicte_app_id',
    'ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS aicte_application_id VARCHAR(100);');

  await safeExec(seq, 'chk_cf_programs_degree_level_v2',
    `ALTER TABLE cf_programs DROP CONSTRAINT IF EXISTS chk_cf_programs_degree_level;
     ALTER TABLE cf_programs ADD CONSTRAINT chk_cf_programs_degree_level 
       CHECK (LOWER(degree_level) IN ('diploma', 'ug', 'pg', 'phd', 'integrated', 'fellowship'));`);

  await safeExec(seq, 'idx_cf_programs_canonical',
    'CREATE INDEX IF NOT EXISTS idx_cf_programs_canonical ON cf_programs(canonical_program_id);');
  await safeExec(seq, 'idx_cf_programs_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_programs_status ON cf_programs(status);');

  await safeExec(seq, 'cf_program_intake_history_table',
    `CREATE TABLE IF NOT EXISTS cf_program_intake_history (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       program_id UUID NOT NULL REFERENCES cf_programs(id) ON DELETE CASCADE,
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       academic_year VARCHAR(20) NOT NULL,
       intake INT NOT NULL,
       intake_previous INT,
       status VARCHAR(50) NOT NULL DEFAULT 'approved',
       flags JSONB DEFAULT '{}'::jsonb,
       source_id UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
       doc_hash VARCHAR(64),
       method VARCHAR(50) DEFAULT 'aicte_eoa',
       verified_status VARCHAR(30) DEFAULT 'unverified',
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'uq_cf_intake_hist_prog_year',
    'CREATE UNIQUE INDEX IF NOT EXISTS uq_cf_intake_hist_prog_year ON cf_program_intake_history(program_id, academic_year);');
  await safeExec(seq, 'idx_cf_intake_hist_college',
    'CREATE INDEX IF NOT EXISTS idx_cf_intake_hist_college ON cf_program_intake_history(college_id);');

  await safeExec(seq, 'cf_college_claims_table',
    `CREATE TABLE IF NOT EXISTS cf_college_claims (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       submitter_name VARCHAR(200) NOT NULL,
       submitter_email VARCHAR(200) NOT NULL,
       submitter_designation VARCHAR(200) NOT NULL,
       submitter_phone VARCHAR(50),
       official_domain VARCHAR(200) NOT NULL,
       eoa_document_url VARCHAR(1000) NOT NULL,
       eoa_doc_hash VARCHAR(64) NOT NULL,
       academic_year VARCHAR(20) NOT NULL,
       extracted_data JSONB,
       verification_status VARCHAR(30) NOT NULL DEFAULT 'pending',
       verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
       verified_at TIMESTAMPTZ,
       rejection_reason TEXT,
       provenance_label VARCHAR(150) NOT NULL DEFAULT 'institute-submitted, matched to AICTE letter',
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_claims_college',
    'CREATE INDEX IF NOT EXISTS idx_cf_claims_college ON cf_college_claims(college_id);');
  await safeExec(seq, 'idx_cf_claims_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_claims_status ON cf_college_claims(verification_status);');

  // ── Phase 7: Accreditation & Scam Shield ──────────────────
  await safeExec(seq, 'idx_cf_accreditations_college_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_accreditations_college_id ON cf_accreditations(college_id);');
  await safeExec(seq, 'idx_cf_accreditations_body',
    'CREATE INDEX IF NOT EXISTS idx_cf_accreditations_body ON cf_accreditations(body);');
  await safeExec(seq, 'idx_cf_accreditations_program_id',
    'CREATE INDEX IF NOT EXISTS idx_cf_accreditations_program_id ON cf_accreditations(program_id);');
  await safeExec(seq, 'idx_cf_accreditations_valid_to',
    'CREATE INDEX IF NOT EXISTS idx_cf_accreditations_valid_to ON cf_accreditations(valid_to);');

  await safeExec(seq, 'idx_cf_recog_list_type',
    'CREATE INDEX IF NOT EXISTS idx_cf_recog_list_type ON cf_recognition_lists(list_type);');
  await safeExec(seq, 'idx_cf_recog_name',
    'CREATE INDEX IF NOT EXISTS idx_cf_recog_name ON cf_recognition_lists(name_in_list);');
  await safeExec(seq, 'idx_cf_recog_matched_college',
    'CREATE INDEX IF NOT EXISTS idx_cf_recog_matched_college ON cf_recognition_lists(matched_college_id);');

  await safeExec(seq, 'cf_correction_requests_table',
    `CREATE TABLE IF NOT EXISTS cf_correction_requests (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id UUID REFERENCES cf_colleges(id) ON DELETE SET NULL,
       entity_type VARCHAR(50) NOT NULL,
       entity_id UUID,
       reporter_name VARCHAR(255) NOT NULL,
       reporter_email VARCHAR(255) NOT NULL,
       reporter_role VARCHAR(100) DEFAULT 'student',
       subject VARCHAR(255) NOT NULL,
       description TEXT NOT NULL,
       evidence_url TEXT,
       status VARCHAR(30) NOT NULL DEFAULT 'pending',
       admin_notes TEXT,
       response_sla_hours INTEGER NOT NULL DEFAULT 48,
       sla_due_at TIMESTAMPTZ,
       resolved_at TIMESTAMPTZ,
       resolved_by UUID,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_corrections_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_corrections_status ON cf_correction_requests(status);');
  await safeExec(seq, 'idx_cf_corrections_college',
    'CREATE INDEX IF NOT EXISTS idx_cf_corrections_college ON cf_correction_requests(college_id);');
  await safeExec(seq, 'idx_cf_corrections_sla_due',
    'CREATE INDEX IF NOT EXISTS idx_cf_corrections_sla_due ON cf_correction_requests(sla_due_at);');

  // ── Phase 8 DDL: True Cost & ROI (DCS Placements & Fee Submissions) ────────
  await safeExec(seq, 'cf_placements_intake_col',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS intake INTEGER NULL;');
  await safeExec(seq, 'cf_placements_lateral_col',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS lateral_entry INTEGER NULL;');
  await safeExec(seq, 'cf_placements_words_col',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS amount_in_words VARCHAR(255) NULL;');
  await safeExec(seq, 'cf_placements_salary_words_matched_col',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS salary_words_matched BOOLEAN DEFAULT TRUE;');
  await safeExec(seq, 'cf_placements_review_needed_col',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS review_needed BOOLEAN DEFAULT FALSE;');
  await safeExec(seq, 'cf_placements_review_reason_col',
    'ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS review_reason TEXT NULL;');
  await safeExec(seq, 'idx_cf_placements_college_level_batch',
    'CREATE INDEX IF NOT EXISTS idx_cf_placements_college_level_batch ON cf_placements (college_id, level, graduating_batch_year);');

  await safeExec(seq, 'cf_fee_submissions_table',
    `CREATE TABLE IF NOT EXISTS cf_fee_submissions (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       program_id UUID REFERENCES cf_programs(id) ON DELETE SET NULL,
       academic_year VARCHAR(20) NOT NULL,
       source_type VARCHAR(50) NOT NULL,
       source_url TEXT NULL,
       doc_hash VARCHAR(64) NULL,
       status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
       stated_total_inr BIGINT NULL,
       calculated_total_inr BIGINT NULL,
       discrepancy_pct NUMERIC(5,2) NULL,
       components_json JSONB NOT NULL DEFAULT '[]'::jsonb,
       waiver_rules_json JSONB NOT NULL DEFAULT '[]'::jsonb,
       reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
       reviewer_notes TEXT NULL,
       reviewed_at TIMESTAMP WITH TIME ZONE NULL,
       created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
       updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_fee_submissions_college_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_fee_submissions_college_status ON cf_fee_submissions (college_id, status);');
  await safeExec(seq, 'idx_cf_fee_submissions_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_fee_submissions_status ON cf_fee_submissions (status);');

  // ── Phase 9 DDL: State Exam Engines & Score-vs-Rank (Wave 1) ───────────────
  await safeExec(seq, 'cf_cutoffs_opening_score_col',
    'ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS opening_score NUMERIC(7,3) NULL;');
  await safeExec(seq, 'cf_cutoffs_closing_score_col',
    'ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS closing_score NUMERIC(7,3) NULL;');
  await safeExec(seq, 'cf_cutoffs_rank_kind_len',
    'ALTER TABLE cf_cutoffs ALTER COLUMN rank_kind TYPE VARCHAR(50);');
  await safeExec(seq, 'idx_cf_cutoffs_counselling_year_round',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_counselling_year_round ON cf_cutoffs (counselling_body, year, round);');
  await safeExec(seq, 'idx_cf_cutoffs_exam_score_year',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_exam_score_year ON cf_cutoffs (exam, rank_kind, year, closing_score);');

  await safeExec(seq, 'cf_state_category_mappings_table',
    `CREATE TABLE IF NOT EXISTS cf_state_category_mappings (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       state VARCHAR(50) NOT NULL,
       counselling_body VARCHAR(100) NOT NULL,
       state_category_code VARCHAR(50) NOT NULL,
       canonical_category VARCHAR(30) NOT NULL,
       gender_pool VARCHAR(30) NOT NULL DEFAULT 'Gender-Neutral',
       quota_scope VARCHAR(50) NOT NULL DEFAULT 'State Level',
       sub_reservation VARCHAR(100) NULL,
       description TEXT NULL,
       citation_rule_ref TEXT NULL,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_state_cat_unique',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_state_cat_unique ON cf_state_category_mappings (state, counselling_body, state_category_code);');
  await safeExec(seq, 'idx_cf_state_cat_canonical',
    'CREATE INDEX IF NOT EXISTS idx_cf_state_cat_canonical ON cf_state_category_mappings (canonical_category);');
  await safeExec(seq, 'idx_cf_state_cat_lookup',
    'CREATE INDEX IF NOT EXISTS idx_cf_state_cat_lookup ON cf_state_category_mappings (state, counselling_body);');

  // ── Phase 10 DDL: Law, Management & Central Universities ───────────────────
  await safeExec(seq, 'cf_cutoffs_cutoff_method_col',
    "ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS cutoff_method VARCHAR(50) NOT NULL DEFAULT 'official';");
  await safeExec(seq, 'idx_cf_cutoffs_cutoff_method',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_cutoff_method ON cf_cutoffs (cutoff_method);');

  await safeExec(seq, 'cf_management_profiles_table',
    `CREATE TABLE IF NOT EXISTS cf_management_profiles (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       program_id UUID REFERENCES cf_programs(id) ON DELETE SET NULL,
       program_name VARCHAR(255) NOT NULL,
       academic_year VARCHAR(20) NOT NULL,
       exam_code VARCHAR(50) NOT NULL DEFAULT 'CAT',
       min_overall_percentile NUMERIC(5,2) NOT NULL,
       min_varc_percentile NUMERIC(5,2) NULL,
       min_dilr_percentile NUMERIC(5,2) NULL,
       min_qa_percentile NUMERIC(5,2) NULL,
       median_work_ex_months NUMERIC(4,1) NULL,
       work_ex_25th_percentile_months NUMERIC(4,1) NULL,
       work_ex_75th_percentile_months NUMERIC(4,1) NULL,
       gender_diversity_pct NUMERIC(5,2) NULL,
       academic_diversity_pct NUMERIC(5,2) NULL,
       median_ug_score_pct NUMERIC(5,2) NULL,
       batch_size INT NULL,
       threshold_notice TEXT NOT NULL DEFAULT 'shortlisting threshold, not an admission guarantee',
       selection_criteria_summary TEXT NULL,
       source_id UUID NOT NULL REFERENCES cf_sources(id) ON DELETE RESTRICT,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_mgmt_profiles_unique',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_mgmt_profiles_unique ON cf_management_profiles (college_id, academic_year, exam_code, program_name);');
  await safeExec(seq, 'idx_cf_mgmt_profiles_exam_percentile',
    'CREATE INDEX IF NOT EXISTS idx_cf_mgmt_profiles_exam_percentile ON cf_management_profiles (exam_code, min_overall_percentile);');
  await safeExec(seq, 'idx_cf_mgmt_profiles_college',
    'CREATE INDEX IF NOT EXISTS idx_cf_mgmt_profiles_college ON cf_management_profiles (college_id);');

  // ── Phase 11 DDL: Actionability and Verified Voices ────────────────────────
  await safeExec(seq, 'cf_official_links_table',
    `CREATE TABLE IF NOT EXISTS cf_official_links (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       link_type VARCHAR(50) NOT NULL,
       url TEXT NULL,
       email TEXT NULL,
       phone TEXT NULL,
       source_url TEXT NOT NULL,
       checked_at TIMESTAMPTZ NULL,
       http_status INT NULL,
       is_redirect BOOLEAN NOT NULL DEFAULT FALSE,
       final_url TEXT NULL,
       tls_valid BOOLEAN NOT NULL DEFAULT TRUE,
       domain_consistent BOOLEAN NOT NULL DEFAULT TRUE,
       status VARCHAR(50) NOT NULL DEFAULT 'verified',
       last_error TEXT NULL,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_official_links_college_type',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_official_links_college_type ON cf_official_links (college_id, link_type);');
  await safeExec(seq, 'idx_cf_official_links_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_official_links_status ON cf_official_links (status);');

  await safeExec(seq, 'cf_campus_infrastructure_table',
    `CREATE TABLE IF NOT EXISTS cf_campus_infrastructure (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       campus_area_acres NUMERIC(7,2) NULL,
       boys_hostel_available BOOLEAN NULL,
       boys_hostel_capacity INT NULL,
       girls_hostel_available BOOLEAN NULL,
       girls_hostel_capacity INT NULL,
       mess_available BOOLEAN NULL,
       library_volumes INT NULL,
       sports_facilities_available BOOLEAN NULL,
       sports_facilities_details JSONB NULL DEFAULT '[]'::jsonb,
       medical_facility_available BOOLEAN NULL,
       transport_available BOOLEAN NULL,
       method VARCHAR(50) NOT NULL,
       verification_state VARCHAR(50) NOT NULL DEFAULT 'unverified',
       verified_at TIMESTAMPTZ NULL,
       source_id UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
       source_ref TEXT NULL,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_campus_infra_college_method',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_campus_infra_college_method ON cf_campus_infrastructure (college_id, method);');
  await safeExec(seq, 'idx_cf_campus_infra_college',
    'CREATE INDEX IF NOT EXISTS idx_cf_campus_infra_college ON cf_campus_infrastructure (college_id);');

  await safeExec(seq, 'cf_student_insights_table',
    `CREATE TABLE IF NOT EXISTS cf_student_insights (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
       is_verified_student BOOLEAN NOT NULL DEFAULT TRUE,
       enrollment_batch_year INT NULL,
       graduation_year INT NULL,
       program_name VARCHAR(255) NULL,
       hostel_rating INT NOT NULL CHECK (hostel_rating BETWEEN 1 AND 5),
       faculty_rating INT NOT NULL CHECK (faculty_rating BETWEEN 1 AND 5),
       placement_reality_rating INT NOT NULL CHECK (placement_reality_rating BETWEEN 1 AND 5),
       campus_safety_rating INT NOT NULL CHECK (campus_safety_rating BETWEEN 1 AND 5),
       cost_surprises_rating INT NOT NULL CHECK (cost_surprises_rating BETWEEN 1 AND 5),
       review_text TEXT NULL,
       display_attribution_consent BOOLEAN NOT NULL DEFAULT FALSE,
       moderation_status VARCHAR(50) NOT NULL DEFAULT 'pending',
       moderated_by UUID NULL REFERENCES users(id) ON DELETE SET NULL,
       moderated_at TIMESTAMPTZ NULL,
       rejection_reason TEXT NULL,
       report_count INT NOT NULL DEFAULT 0,
       is_taken_down BOOLEAN NOT NULL DEFAULT FALSE,
       takedown_reason TEXT NULL,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_student_insights_college_user',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_student_insights_college_user ON cf_student_insights (college_id, user_id);');
  await safeExec(seq, 'idx_cf_student_insights_college_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_student_insights_college_status ON cf_student_insights (college_id, moderation_status);');
  await safeExec(seq, 'idx_cf_student_insights_moderation',
    'CREATE INDEX IF NOT EXISTS idx_cf_student_insights_moderation ON cf_student_insights (moderation_status, report_count);');

  await safeExec(seq, 'cf_application_deadlines_table',
    `CREATE TABLE IF NOT EXISTS cf_application_deadlines (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
       admission_cycle VARCHAR(50) NOT NULL,
       exam_name VARCHAR(100) NULL,
       application_start_date DATE NULL,
       application_end_date DATE NOT NULL,
       exam_date DATE NULL,
       source_url TEXT NOT NULL,
       source_checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       notes TEXT NULL,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`);
  await safeExec(seq, 'idx_cf_app_deadlines_college',
    'CREATE INDEX IF NOT EXISTS idx_cf_app_deadlines_college ON cf_application_deadlines (college_id);');
  await safeExec(seq, 'idx_cf_app_deadlines_end_date',
    'CREATE INDEX IF NOT EXISTS idx_cf_app_deadlines_end_date ON cf_application_deadlines (application_end_date);');

  // ── Phase 12: Agent v2, Multilingual and Claim-Level Grounding ───────────────
  await safeExec(seq, 'cf_advisor_messages_agent_v2_cols',
    `ALTER TABLE cf_advisor_messages 
       ADD COLUMN IF NOT EXISTS structured_claims JSONB DEFAULT '[]'::jsonb,
       ADD COLUMN IF NOT EXISTS grounded_facts JSONB DEFAULT '[]'::jsonb,
       ADD COLUMN IF NOT EXISTS language VARCHAR(20) DEFAULT 'en',
       ADD COLUMN IF NOT EXISTS agent_version VARCHAR(20) DEFAULT 'v2';`);
  await safeExec(seq, 'idx_cf_advisor_messages_agent_version',
    'CREATE INDEX IF NOT EXISTS idx_cf_advisor_messages_agent_version ON cf_advisor_messages (agent_version);');

  // ── Phase 13: Launch Hardening, Freshness Monitors & Compound Indexes ────────
  await safeExec(seq, 'cf_sources_freshness_cols',
    `ALTER TABLE cf_sources 
       ADD COLUMN IF NOT EXISTS last_checked_at TIMESTAMPTZ,
       ADD COLUMN IF NOT EXISTS content_hash VARCHAR(128),
       ADD COLUMN IF NOT EXISTS last_http_status INTEGER,
       ADD COLUMN IF NOT EXISTS last_modified_header VARCHAR(128),
       ADD COLUMN IF NOT EXISTS etag_header VARCHAR(128),
       ADD COLUMN IF NOT EXISTS domain VARCHAR(50) DEFAULT 'general';`);
  await safeExec(seq, 'idx_cf_sources_domain',
    'CREATE INDEX IF NOT EXISTS idx_cf_sources_domain ON cf_sources (domain);');

  await safeExec(seq, 'cf_freshness_alerts_table',
    `CREATE TABLE IF NOT EXISTS cf_freshness_alerts (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       source_id UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
       source_name VARCHAR(255) NOT NULL,
       domain VARCHAR(50) NOT NULL,
       alert_type VARCHAR(50) NOT NULL,
       status VARCHAR(50) NOT NULL DEFAULT 'unread',
       details JSONB NOT NULL DEFAULT '{}'::jsonb,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       resolved_at TIMESTAMPTZ
     );`);
  await safeExec(seq, 'idx_cf_freshness_alerts_domain_status',
    'CREATE INDEX IF NOT EXISTS idx_cf_freshness_alerts_domain_status ON cf_freshness_alerts (domain, status);');
  await safeExec(seq, 'idx_cf_freshness_alerts_created_at',
    'CREATE INDEX IF NOT EXISTS idx_cf_freshness_alerts_created_at ON cf_freshness_alerts (created_at DESC);');
  await safeExec(seq, 'idx_cf_cutoffs_exam_year_round',
    'CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_exam_year_round ON cf_cutoffs (exam, year, round);');

  console.log('[CF Bootstrap] Phase 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12 & 13 DDL complete.');
}

export const initCollegeFinderDb = runCfBootstrap;
