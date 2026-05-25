/**
 * Papers database migration — runs at auth-service startup.
 *
 * Safely patches production schema using IF NOT EXISTS guards so it:
 * - Creates new tables that don't yet exist
 * - Adds missing columns to tables that exist with an older schema
 * - Never DROPs anything (production-safe)
 * - Is idempotent (safe to run multiple times)
 */
import { QueryInterface } from 'sequelize';
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';

export async function runPapersMigration(): Promise<void> {
  const qi = sequelize.getQueryInterface() as QueryInterface;

  try {
    logger.info('🔧 Running papers schema migration...');

    // ── 1. paper_categories ──────────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS paper_categories (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name        VARCHAR(100) NOT NULL,
        slug        VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        icon        VARCHAR(50)  DEFAULT '📄',
        "order"     INTEGER      DEFAULT 0,
        is_active   BOOLEAN      DEFAULT true,
        created_at  TIMESTAMP    DEFAULT NOW(),
        updated_at  TIMESTAMP    DEFAULT NOW()
      );
    `);

    // Add any columns that may be missing from an older paper_categories schema
    await sequelize.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='paper_categories' AND column_name='is_active')
          THEN ALTER TABLE paper_categories ADD COLUMN is_active BOOLEAN DEFAULT true; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='paper_categories' AND column_name='icon')
          THEN ALTER TABLE paper_categories ADD COLUMN icon VARCHAR(50) DEFAULT '📄'; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='paper_categories' AND column_name='"order"')
          THEN ALTER TABLE paper_categories ADD COLUMN "order" INTEGER DEFAULT 0; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='paper_categories' AND column_name='updated_at')
          THEN ALTER TABLE paper_categories ADD COLUMN updated_at TIMESTAMP DEFAULT NOW(); END IF;
      END $$;
    `);

    // ── 2. boards ────────────────────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS boards (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name       VARCHAR(100) NOT NULL,
        slug       VARCHAR(100) UNIQUE NOT NULL,
        short_name VARCHAR(20),
        type       VARCHAR(50),
        state      VARCHAR(100),
        is_active  BOOLEAN   DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await sequelize.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='boards' AND column_name='is_active')
          THEN ALTER TABLE boards ADD COLUMN is_active BOOLEAN DEFAULT true; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='boards' AND column_name='short_name')
          THEN ALTER TABLE boards ADD COLUMN short_name VARCHAR(20); END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='boards' AND column_name='state')
          THEN ALTER TABLE boards ADD COLUMN state VARCHAR(100); END IF;
      END $$;
    `);

    // ── 3. subjects ──────────────────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name      VARCHAR(100) NOT NULL,
        slug      VARCHAR(100) UNIQUE NOT NULL,
        code      VARCHAR(20),
        icon      VARCHAR(50)  DEFAULT '📚',
        color     VARCHAR(20)  DEFAULT '#6366f1',
        is_active BOOLEAN      DEFAULT true,
        created_at TIMESTAMP   DEFAULT NOW(),
        updated_at TIMESTAMP   DEFAULT NOW()
      );
    `);
    await sequelize.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='subjects' AND column_name='is_active')
          THEN ALTER TABLE subjects ADD COLUMN is_active BOOLEAN DEFAULT true; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='subjects' AND column_name='icon')
          THEN ALTER TABLE subjects ADD COLUMN icon VARCHAR(50) DEFAULT '📚'; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='subjects' AND column_name='color')
          THEN ALTER TABLE subjects ADD COLUMN color VARCHAR(20) DEFAULT '#6366f1'; END IF;
      END $$;
    `);

    // ── 4. exam_types ────────────────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS exam_types (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        category_id UUID REFERENCES paper_categories(id) ON DELETE SET NULL,
        name        VARCHAR(100) NOT NULL,
        slug        VARCHAR(100) UNIQUE NOT NULL,
        difficulty  VARCHAR(50),
        duration    VARCHAR(50),
        total_marks INTEGER,
        is_active   BOOLEAN   DEFAULT true,
        created_at  TIMESTAMP DEFAULT NOW(),
        updated_at  TIMESTAMP DEFAULT NOW()
      );
    `);
    await sequelize.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='exam_types' AND column_name='category_id')
          THEN ALTER TABLE exam_types ADD COLUMN category_id UUID; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='exam_types' AND column_name='is_active')
          THEN ALTER TABLE exam_types ADD COLUMN is_active BOOLEAN DEFAULT true; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='exam_types' AND column_name='total_marks')
          THEN ALTER TABLE exam_types ADD COLUMN total_marks INTEGER; END IF;
      END $$;
    `);

    // ── 5. papers — the main table with many schema versions in the wild ──────
    // Create if not exists with full schema
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS papers (
        id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        category_id     UUID REFERENCES paper_categories(id) ON DELETE SET NULL,
        exam_type_id    UUID REFERENCES exam_types(id)       ON DELETE SET NULL,
        board_id        UUID REFERENCES boards(id)           ON DELETE SET NULL,
        subject_id      UUID REFERENCES subjects(id)         ON DELETE SET NULL,
        title           VARCHAR(500) NOT NULL,
        slug            VARCHAR(500) UNIQUE NOT NULL,
        description     TEXT,
        year            INTEGER NOT NULL DEFAULT 2024,
        class_level     VARCHAR(20),
        stream          VARCHAR(100),
        semester        INTEGER,
        course          VARCHAR(200),
        specialization  VARCHAR(200),
        exam_session    VARCHAR(100),
        file_url        TEXT,
        file_type       VARCHAR(20)  DEFAULT 'pdf',
        has_solution    BOOLEAN      DEFAULT false,
        solution_url    TEXT,
        language        VARCHAR(20)  DEFAULT 'en',
        difficulty      VARCHAR(50)  DEFAULT 'medium',
        duration        VARCHAR(50),
        duration_minutes INTEGER,
        total_marks     INTEGER,
        download_count  INTEGER      DEFAULT 0,
        view_count      INTEGER      DEFAULT 0,
        rating          FLOAT        DEFAULT 0,
        rating_count    INTEGER      DEFAULT 0,
        tags            TEXT,
        is_verified     BOOLEAN      DEFAULT true,
        is_featured     BOOLEAN      DEFAULT false,
        is_active       BOOLEAN      DEFAULT true,
        has_digital_exam BOOLEAN     DEFAULT false,
        language_en_url TEXT,
        language_hi_url TEXT,
        solution_en_url TEXT,
        solution_hi_url TEXT,
        created_by      UUID,
        created_at      TIMESTAMP    DEFAULT NOW(),
        updated_at      TIMESTAMP    DEFAULT NOW()
      );
    `);

    // Patch any existing papers table that's missing columns (old schema)
    await sequelize.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='category_id')
          THEN ALTER TABLE papers ADD COLUMN category_id UUID; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='exam_type_id')
          THEN ALTER TABLE papers ADD COLUMN exam_type_id UUID; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='board_id')
          THEN ALTER TABLE papers ADD COLUMN board_id UUID; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='subject_id')
          THEN ALTER TABLE papers ADD COLUMN subject_id UUID; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='slug')
          THEN ALTER TABLE papers ADD COLUMN slug VARCHAR(500); END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='is_active')
          THEN ALTER TABLE papers ADD COLUMN is_active BOOLEAN DEFAULT true; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='is_featured')
          THEN ALTER TABLE papers ADD COLUMN is_featured BOOLEAN DEFAULT false; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='is_verified')
          THEN ALTER TABLE papers ADD COLUMN is_verified BOOLEAN DEFAULT true; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='has_digital_exam')
          THEN ALTER TABLE papers ADD COLUMN has_digital_exam BOOLEAN DEFAULT false; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='has_solution')
          THEN ALTER TABLE papers ADD COLUMN has_solution BOOLEAN DEFAULT false; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='difficulty')
          THEN ALTER TABLE papers ADD COLUMN difficulty VARCHAR(50) DEFAULT 'medium'; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='duration_minutes')
          THEN ALTER TABLE papers ADD COLUMN duration_minutes INTEGER; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='total_marks')
          THEN ALTER TABLE papers ADD COLUMN total_marks INTEGER; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='download_count')
          THEN ALTER TABLE papers ADD COLUMN download_count INTEGER DEFAULT 0; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='view_count')
          THEN ALTER TABLE papers ADD COLUMN view_count INTEGER DEFAULT 0; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='rating')
          THEN ALTER TABLE papers ADD COLUMN rating FLOAT DEFAULT 0; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='rating_count')
          THEN ALTER TABLE papers ADD COLUMN rating_count INTEGER DEFAULT 0; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='language_en_url')
          THEN ALTER TABLE papers ADD COLUMN language_en_url TEXT; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='language_hi_url')
          THEN ALTER TABLE papers ADD COLUMN language_hi_url TEXT; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='solution_en_url')
          THEN ALTER TABLE papers ADD COLUMN solution_en_url TEXT; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='solution_hi_url')
          THEN ALTER TABLE papers ADD COLUMN solution_hi_url TEXT; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='tags')
          THEN ALTER TABLE papers ADD COLUMN tags TEXT; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='class_level')
          THEN ALTER TABLE papers ADD COLUMN class_level VARCHAR(20); END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='stream')
          THEN ALTER TABLE papers ADD COLUMN stream VARCHAR(100); END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='file_type')
          THEN ALTER TABLE papers ADD COLUMN file_type VARCHAR(20) DEFAULT 'pdf'; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='language')
          THEN ALTER TABLE papers ADD COLUMN language VARCHAR(20) DEFAULT 'en'; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='solution_url')
          THEN ALTER TABLE papers ADD COLUMN solution_url TEXT; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='created_by')
          THEN ALTER TABLE papers ADD COLUMN created_by UUID; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='description')
          THEN ALTER TABLE papers ADD COLUMN description TEXT; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='year')
          THEN ALTER TABLE papers ADD COLUMN year INTEGER DEFAULT 2024; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='file_url')
          THEN ALTER TABLE papers ADD COLUMN file_url TEXT; END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='papers' AND column_name='updated_at')
          THEN ALTER TABLE papers ADD COLUMN updated_at TIMESTAMP DEFAULT NOW(); END IF;
      END $$;
    `);

    // Fix slug uniqueness — some old rows may have null slug, patch them
    await sequelize.query(`
      UPDATE papers SET slug = CONCAT(
        LOWER(REGEXP_REPLACE(TRIM(title), '[^a-zA-Z0-9]+', '-', 'g')),
        '-', EXTRACT(EPOCH FROM created_at)::BIGINT
      ) WHERE slug IS NULL OR slug = '';
    `).catch(() => { /* non-fatal: if title column doesn't exist skip */ });

    // ── 6. paper_questions ───────────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS paper_questions (
        id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        paper_id        UUID NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
        question_number INTEGER NOT NULL,
        question_text_en TEXT NOT NULL,
        question_text_hi TEXT,
        option_a_en     TEXT NOT NULL,
        option_b_en     TEXT NOT NULL,
        option_c_en     TEXT NOT NULL,
        option_d_en     TEXT NOT NULL,
        option_a_hi     TEXT,
        option_b_hi     TEXT,
        option_c_hi     TEXT,
        option_d_hi     TEXT,
        correct_option  CHAR(1) NOT NULL,
        explanation_en  TEXT,
        explanation_hi  TEXT,
        marks           INTEGER DEFAULT 1,
        negative_marks  FLOAT   DEFAULT 0,
        section         VARCHAR(100),
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
      );
    `);

    // ── 7. exam_attempts ─────────────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS exam_attempts (
        id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id            UUID NOT NULL,
        paper_id           UUID NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
        language           VARCHAR(5)  DEFAULT 'en',
        started_at         TIMESTAMP   DEFAULT NOW(),
        submitted_at       TIMESTAMP,
        total_time_seconds INTEGER,
        answers            JSONB       DEFAULT '{}',
        score              FLOAT,
        total_marks        INTEGER     DEFAULT 0,
        correct_count      INTEGER     DEFAULT 0,
        wrong_count        INTEGER     DEFAULT 0,
        unattempted_count  INTEGER     DEFAULT 0,
        section_scores     JSONB,
        is_completed       BOOLEAN     DEFAULT false,
        created_at         TIMESTAMP   DEFAULT NOW()
      );
    `);

    // ── 8. paper_bookmarks ───────────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS paper_bookmarks (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id    UUID NOT NULL,
        paper_id   UUID NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, paper_id)
      );
    `);

    // ── 9. paper_request_boards ──────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS paper_request_boards (
        id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title           VARCHAR(500) NOT NULL,
        description     TEXT,
        category        VARCHAR(100),
        exam_type       VARCHAR(100),
        year            INTEGER,
        subject         VARCHAR(100),
        requested_by    UUID,
        requester_name  VARCHAR(200) DEFAULT 'Anonymous',
        requester_email VARCHAR(200),
        upvote_count    INTEGER  DEFAULT 0,
        upvoted_by      JSONB    DEFAULT '[]',
        status          VARCHAR(50) DEFAULT 'pending',
        admin_note      TEXT,
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
      );
    `);

    // ── 10. study_groups ─────────────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS study_groups (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name        VARCHAR(200) NOT NULL,
        description TEXT,
        paper_id    UUID,
        creator_id  UUID NOT NULL,
        invite_code VARCHAR(20) UNIQUE,
        max_members INTEGER  DEFAULT 10,
        is_active   BOOLEAN  DEFAULT true,
        started_at  TIMESTAMP,
        status      VARCHAR(50) DEFAULT 'waiting',
        created_at  TIMESTAMP DEFAULT NOW(),
        updated_at  TIMESTAMP DEFAULT NOW()
      );
    `);

    // ── 11. study_group_members ───────────────────────────────────────────────
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS study_group_members (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        group_id    UUID NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
        user_id     UUID NOT NULL,
        score       FLOAT   DEFAULT 0,
        finished_at TIMESTAMP,
        role        VARCHAR(50) DEFAULT 'member',
        created_at  TIMESTAMP DEFAULT NOW(),
        updated_at  TIMESTAMP DEFAULT NOW(),
        UNIQUE(group_id, user_id)
      );
    `);

    // ── 12. Indexes ───────────────────────────────────────────────────────────
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_papers_category_id     ON papers(category_id);
      CREATE INDEX IF NOT EXISTS idx_papers_is_active        ON papers(is_active);
      CREATE INDEX IF NOT EXISTS idx_papers_is_featured      ON papers(is_featured);
      CREATE INDEX IF NOT EXISTS idx_papers_year             ON papers(year);
      CREATE INDEX IF NOT EXISTS idx_paper_questions_paper   ON paper_questions(paper_id);
      CREATE INDEX IF NOT EXISTS idx_exam_attempts_user      ON exam_attempts(user_id);
      CREATE INDEX IF NOT EXISTS idx_exam_attempts_paper     ON exam_attempts(paper_id);
      CREATE INDEX IF NOT EXISTS idx_paper_bookmarks_user    ON paper_bookmarks(user_id);
      CREATE INDEX IF NOT EXISTS idx_study_groups_invite     ON study_groups(invite_code);
      CREATE INDEX IF NOT EXISTS idx_study_group_members_grp ON study_group_members(group_id);
    `);

    logger.info('✅ Papers schema migration complete');
  } catch (err: any) {
    // Log but don't crash — existing auth routes must keep working
    logger.error('⚠️  Papers migration error (non-fatal):', err.message);
  }
}
