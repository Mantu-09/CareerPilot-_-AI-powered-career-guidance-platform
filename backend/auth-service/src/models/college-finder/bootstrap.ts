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

  await safeExec(seq, 'chk_cf_colleges_status',
    `DO $$ BEGIN ALTER TABLE cf_colleges ADD CONSTRAINT chk_cf_colleges_status CHECK (status IN ('active','hidden')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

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

  console.log('[CF Bootstrap] Done. Capabilities:', cfCapabilities);
}
