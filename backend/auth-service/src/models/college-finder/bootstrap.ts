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

  await safeExec(seq, 'chk_cf_fees_verified_status',
    `DO $$ BEGIN ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_verified_status CHECK (verified_status IN ('unverified','verified','disputed')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_placements_verified_status',
    `DO $$ BEGIN ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_verified_status CHECK (verified_status IN ('unverified','verified','disputed')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_cutoffs_verified_status',
    `DO $$ BEGIN ALTER TABLE cf_cutoffs ADD CONSTRAINT chk_cf_cutoffs_verified_status CHECK (verified_status IN ('unverified','verified','disputed')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_match_candidates_status',
    `DO $$ BEGIN ALTER TABLE cf_match_candidates ADD CONSTRAINT chk_cf_match_candidates_status CHECK (status IN ('pending','approved','rejected')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await safeExec(seq, 'chk_cf_change_log_action',
    `DO $$ BEGIN ALTER TABLE cf_change_log ADD CONSTRAINT chk_cf_change_log_action CHECK (action IN ('create','update','delete','import','merge')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  // ── Column additions (idempotent) ─────────────────────────────────────────
  // Add unchanged column to cf_import_runs (Phase 2b addition).
  // ALTER TABLE ... ADD COLUMN IF NOT EXISTS is idempotent on PostgreSQL 9.6+.
  await safeExec(seq, 'cf_import_runs.unchanged column',
    `ALTER TABLE cf_import_runs ADD COLUMN IF NOT EXISTS unchanged INTEGER NOT NULL DEFAULT 0;`);

  console.log('[CF Bootstrap] Done. Capabilities:', cfCapabilities);
}
