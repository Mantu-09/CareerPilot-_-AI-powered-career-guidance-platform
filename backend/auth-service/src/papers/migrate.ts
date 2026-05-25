/**
 * Papers database migration — runs at auth-service startup.
 *
 * KEY DESIGN: Each ALTER TABLE is a SEPARATE awaited call with its own
 * try/catch. This means one failure never blocks another — every column
 * gets added regardless of what else fails.
 *
 * Uses PostgreSQL native: ALTER TABLE ... ADD COLUMN IF NOT EXISTS
 * which is simpler and safer than DO $$ blocks.
 */
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';

/** Run a single SQL statement; log and swallow any error so others still run. */
async function safeQuery(sql: string, label: string): Promise<void> {
  try {
    await sequelize.query(sql);
  } catch (err: any) {
    // "already exists" errors are expected on re-run — downgrade to debug
    if (err.message?.includes('already exists')) {
      logger.debug(`⏭️  [migration] ${label}: already exists`);
    } else {
      logger.warn(`⚠️  [migration] ${label}: ${err.message}`);
    }
  }
}

export async function runPapersMigration(): Promise<void> {
  logger.info('🔧 Running papers schema migration...');

  // ── paper_categories ───────────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS paper_categories (
      id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      name        VARCHAR(100) NOT NULL,
      slug        VARCHAR(100) UNIQUE NOT NULL,
      description TEXT,
      icon        VARCHAR(50)  DEFAULT '📄',
      "order"     INTEGER      DEFAULT 0,
      is_active   BOOLEAN      DEFAULT true,
      created_at  TIMESTAMP    DEFAULT NOW(),
      updated_at  TIMESTAMP    DEFAULT NOW()
    )`, 'create paper_categories');

  await safeQuery(`ALTER TABLE paper_categories ADD COLUMN IF NOT EXISTS is_active   BOOLEAN      DEFAULT true`,  'paper_categories.is_active');
  await safeQuery(`ALTER TABLE paper_categories ADD COLUMN IF NOT EXISTS icon        VARCHAR(50)  DEFAULT '📄'`, 'paper_categories.icon');
  await safeQuery(`ALTER TABLE paper_categories ADD COLUMN IF NOT EXISTS "order"     INTEGER      DEFAULT 0`,     'paper_categories.order');
  await safeQuery(`ALTER TABLE paper_categories ADD COLUMN IF NOT EXISTS description TEXT`,                       'paper_categories.description');
  await safeQuery(`ALTER TABLE paper_categories ADD COLUMN IF NOT EXISTS updated_at  TIMESTAMP    DEFAULT NOW()`, 'paper_categories.updated_at');

  // ── boards ─────────────────────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS boards (
      id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      name        VARCHAR(100) NOT NULL,
      slug        VARCHAR(100) UNIQUE NOT NULL,
      short_name  VARCHAR(20),
      type        VARCHAR(50),
      state       VARCHAR(100),
      is_active   BOOLEAN      DEFAULT true,
      created_at  TIMESTAMP    DEFAULT NOW(),
      updated_at  TIMESTAMP    DEFAULT NOW()
    )`, 'create boards');

  await safeQuery(`ALTER TABLE boards ADD COLUMN IF NOT EXISTS is_active  BOOLEAN     DEFAULT true`, 'boards.is_active');
  await safeQuery(`ALTER TABLE boards ADD COLUMN IF NOT EXISTS short_name VARCHAR(20)`,              'boards.short_name');
  await safeQuery(`ALTER TABLE boards ADD COLUMN IF NOT EXISTS state      VARCHAR(100)`,             'boards.state');
  await safeQuery(`ALTER TABLE boards ADD COLUMN IF NOT EXISTS type       VARCHAR(50)`,              'boards.type');

  // ── subjects ───────────────────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS subjects (
      id        UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      name      VARCHAR(100) NOT NULL,
      slug      VARCHAR(100) UNIQUE NOT NULL,
      code      VARCHAR(20),
      icon      VARCHAR(50)  DEFAULT '📚',
      color     VARCHAR(20)  DEFAULT '#6366f1',
      is_active BOOLEAN      DEFAULT true,
      created_at TIMESTAMP   DEFAULT NOW(),
      updated_at TIMESTAMP   DEFAULT NOW()
    )`, 'create subjects');

  await safeQuery(`ALTER TABLE subjects ADD COLUMN IF NOT EXISTS is_active BOOLEAN    DEFAULT true`,      'subjects.is_active');
  await safeQuery(`ALTER TABLE subjects ADD COLUMN IF NOT EXISTS icon      VARCHAR(50) DEFAULT '📚'`,     'subjects.icon');
  await safeQuery(`ALTER TABLE subjects ADD COLUMN IF NOT EXISTS color     VARCHAR(20) DEFAULT '#6366f1'`,'subjects.color');
  await safeQuery(`ALTER TABLE subjects ADD COLUMN IF NOT EXISTS code      VARCHAR(20)`,                   'subjects.code');

  // ── exam_types ─────────────────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS exam_types (
      id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      category_id UUID,
      name        VARCHAR(100) NOT NULL,
      slug        VARCHAR(100) UNIQUE NOT NULL,
      difficulty  VARCHAR(50),
      duration    VARCHAR(50),
      total_marks INTEGER,
      is_active   BOOLEAN      DEFAULT true,
      created_at  TIMESTAMP    DEFAULT NOW(),
      updated_at  TIMESTAMP    DEFAULT NOW()
    )`, 'create exam_types');

  await safeQuery(`ALTER TABLE exam_types ADD COLUMN IF NOT EXISTS category_id UUID`,                      'exam_types.category_id');
  await safeQuery(`ALTER TABLE exam_types ADD COLUMN IF NOT EXISTS is_active   BOOLEAN  DEFAULT true`,    'exam_types.is_active');
  await safeQuery(`ALTER TABLE exam_types ADD COLUMN IF NOT EXISTS total_marks INTEGER`,                   'exam_types.total_marks');
  await safeQuery(`ALTER TABLE exam_types ADD COLUMN IF NOT EXISTS difficulty  VARCHAR(50)`,               'exam_types.difficulty');
  await safeQuery(`ALTER TABLE exam_types ADD COLUMN IF NOT EXISTS duration    VARCHAR(50)`,               'exam_types.duration');

  // ── papers — most columns to patch ────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS papers (
      id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      title           VARCHAR(500) NOT NULL,
      slug            VARCHAR(500) UNIQUE,
      description     TEXT,
      year            INTEGER      DEFAULT 2024,
      file_url        TEXT,
      file_type       VARCHAR(20)  DEFAULT 'pdf',
      language        VARCHAR(20)  DEFAULT 'en',
      difficulty      VARCHAR(50)  DEFAULT 'medium',
      duration        VARCHAR(50),
      category_id     UUID,
      exam_type_id    UUID,
      board_id        UUID,
      subject_id      UUID,
      class_level     VARCHAR(20),
      stream          VARCHAR(100),
      semester        INTEGER,
      course          VARCHAR(200),
      specialization  VARCHAR(200),
      exam_session    VARCHAR(100),
      has_solution    BOOLEAN      DEFAULT false,
      solution_url    TEXT,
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
    )`, 'create papers');

  // Patch every column that might be missing from an older papers schema
  const papersCols: [string, string][] = [
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS category_id      UUID`,                           'papers.category_id'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS exam_type_id     UUID`,                           'papers.exam_type_id'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS board_id         UUID`,                           'papers.board_id'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS subject_id       UUID`,                           'papers.subject_id'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS slug             VARCHAR(500)`,                   'papers.slug'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS is_active        BOOLEAN DEFAULT true`,           'papers.is_active'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS is_featured      BOOLEAN DEFAULT false`,          'papers.is_featured'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS is_verified      BOOLEAN DEFAULT true`,           'papers.is_verified'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS has_digital_exam BOOLEAN DEFAULT false`,          'papers.has_digital_exam'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS has_solution     BOOLEAN DEFAULT false`,          'papers.has_solution'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS difficulty       VARCHAR(50) DEFAULT 'medium'`,   'papers.difficulty'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS duration_minutes INTEGER`,                        'papers.duration_minutes'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS total_marks      INTEGER`,                        'papers.total_marks'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS download_count   INTEGER DEFAULT 0`,              'papers.download_count'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS view_count       INTEGER DEFAULT 0`,              'papers.view_count'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS rating           FLOAT DEFAULT 0`,                'papers.rating'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS rating_count     INTEGER DEFAULT 0`,              'papers.rating_count'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS language_en_url  TEXT`,                          'papers.language_en_url'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS language_hi_url  TEXT`,                          'papers.language_hi_url'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS solution_en_url  TEXT`,                          'papers.solution_en_url'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS solution_hi_url  TEXT`,                          'papers.solution_hi_url'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS tags             TEXT`,                           'papers.tags'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS class_level      VARCHAR(20)`,                   'papers.class_level'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS stream           VARCHAR(100)`,                  'papers.stream'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS semester         INTEGER`,                       'papers.semester'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS course           VARCHAR(200)`,                  'papers.course'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS specialization   VARCHAR(200)`,                  'papers.specialization'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS exam_session     VARCHAR(100)`,                  'papers.exam_session'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS file_type        VARCHAR(20) DEFAULT 'pdf'`,     'papers.file_type'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS language         VARCHAR(20) DEFAULT 'en'`,      'papers.language'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS solution_url     TEXT`,                          'papers.solution_url'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS created_by       UUID`,                          'papers.created_by'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS description      TEXT`,                          'papers.description'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS year             INTEGER DEFAULT 2024`,           'papers.year'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS file_url         TEXT`,                          'papers.file_url'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS duration         VARCHAR(50)`,                   'papers.duration'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS created_at       TIMESTAMP DEFAULT NOW()`,        'papers.created_at'],
    [`ALTER TABLE papers ADD COLUMN IF NOT EXISTS updated_at       TIMESTAMP DEFAULT NOW()`,        'papers.updated_at'],
  ];
  for (const [sql, label] of papersCols) {
    await safeQuery(sql, label);
  }

  // Populate NULL slugs so the UNIQUE constraint can eventually be applied
  await safeQuery(`
    UPDATE papers
    SET slug = LOWER(REGEXP_REPLACE(TRIM(title), '[^a-zA-Z0-9]+', '-', 'g'))
              || '-' || FLOOR(EXTRACT(EPOCH FROM COALESCE(created_at, NOW())))::TEXT
    WHERE slug IS NULL OR slug = ''
  `, 'papers: backfill null slugs');

  // ── paper_questions ────────────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS paper_questions (
      id              UUID     PRIMARY KEY DEFAULT gen_random_uuid(),
      paper_id        UUID     NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
      question_number INTEGER  NOT NULL,
      question_text_en TEXT    NOT NULL,
      question_text_hi TEXT,
      option_a_en     TEXT     NOT NULL,
      option_b_en     TEXT     NOT NULL,
      option_c_en     TEXT     NOT NULL,
      option_d_en     TEXT     NOT NULL,
      option_a_hi     TEXT,
      option_b_hi     TEXT,
      option_c_hi     TEXT,
      option_d_hi     TEXT,
      correct_option  CHAR(1)  NOT NULL,
      explanation_en  TEXT,
      explanation_hi  TEXT,
      marks           INTEGER  DEFAULT 1,
      negative_marks  FLOAT    DEFAULT 0,
      section         VARCHAR(100),
      created_at      TIMESTAMP DEFAULT NOW(),
      updated_at      TIMESTAMP DEFAULT NOW()
    )`, 'create paper_questions');

  // ── exam_attempts ──────────────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS exam_attempts (
      id                UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id           UUID      NOT NULL,
      paper_id          UUID      NOT NULL,
      language          VARCHAR(5) DEFAULT 'en',
      started_at        TIMESTAMP  DEFAULT NOW(),
      submitted_at      TIMESTAMP,
      total_time_seconds INTEGER,
      answers           JSONB      DEFAULT '{}',
      score             FLOAT,
      total_marks       INTEGER    DEFAULT 0,
      correct_count     INTEGER    DEFAULT 0,
      wrong_count       INTEGER    DEFAULT 0,
      unattempted_count INTEGER    DEFAULT 0,
      section_scores    JSONB,
      is_completed      BOOLEAN    DEFAULT false,
      created_at        TIMESTAMP  DEFAULT NOW()
    )`, 'create exam_attempts');

  // Patch every column that might be missing from an older exam_attempts schema
  const examAttemptsCols: [string, string][] = [
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS user_id            UUID`,                    'exam_attempts.user_id'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS paper_id           UUID`,                    'exam_attempts.paper_id'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS language           VARCHAR(5) DEFAULT 'en'`, 'exam_attempts.language'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS started_at         TIMESTAMP  DEFAULT NOW()`,'exam_attempts.started_at'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS submitted_at       TIMESTAMP`,               'exam_attempts.submitted_at'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS total_time_seconds INTEGER`,                 'exam_attempts.total_time_seconds'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS answers            JSONB DEFAULT '{}'`,      'exam_attempts.answers'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS score              FLOAT`,                   'exam_attempts.score'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS total_marks        INTEGER DEFAULT 0`,       'exam_attempts.total_marks'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS correct_count      INTEGER DEFAULT 0`,       'exam_attempts.correct_count'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS wrong_count        INTEGER DEFAULT 0`,       'exam_attempts.wrong_count'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS unattempted_count  INTEGER DEFAULT 0`,       'exam_attempts.unattempted_count'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS section_scores     JSONB`,                   'exam_attempts.section_scores'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS is_completed       BOOLEAN DEFAULT false`,   'exam_attempts.is_completed'],
    [`ALTER TABLE exam_attempts ADD COLUMN IF NOT EXISTS created_at         TIMESTAMP DEFAULT NOW()`, 'exam_attempts.created_at'],
  ];
  for (const [sql, label] of examAttemptsCols) {
    await safeQuery(sql, label);
  }

  // Patch paper_questions columns too
  const paperQuestionsCols: [string, string][] = [
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS paper_id         UUID`,              'paper_questions.paper_id'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS question_number  INTEGER DEFAULT 1`, 'paper_questions.question_number'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS question_text_en TEXT`,              'paper_questions.question_text_en'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS question_text_hi TEXT`,              'paper_questions.question_text_hi'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS option_a_en      TEXT`,              'paper_questions.option_a_en'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS option_b_en      TEXT`,              'paper_questions.option_b_en'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS option_c_en      TEXT`,              'paper_questions.option_c_en'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS option_d_en      TEXT`,              'paper_questions.option_d_en'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS option_a_hi      TEXT`,              'paper_questions.option_a_hi'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS option_b_hi      TEXT`,              'paper_questions.option_b_hi'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS option_c_hi      TEXT`,              'paper_questions.option_c_hi'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS option_d_hi      TEXT`,              'paper_questions.option_d_hi'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS correct_option   CHAR(1)`,           'paper_questions.correct_option'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS explanation_en   TEXT`,              'paper_questions.explanation_en'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS explanation_hi   TEXT`,              'paper_questions.explanation_hi'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS marks            INTEGER DEFAULT 1`, 'paper_questions.marks'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS negative_marks   FLOAT   DEFAULT 0`, 'paper_questions.negative_marks'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS section          VARCHAR(100)`,      'paper_questions.section'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS created_at       TIMESTAMP DEFAULT NOW()`, 'paper_questions.created_at'],
    [`ALTER TABLE paper_questions ADD COLUMN IF NOT EXISTS updated_at       TIMESTAMP DEFAULT NOW()`, 'paper_questions.updated_at'],
  ];
  for (const [sql, label] of paperQuestionsCols) {
    await safeQuery(sql, label);
  }

  // ── paper_bookmarks ────────────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS paper_bookmarks (
      id         UUID     PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id    UUID     NOT NULL,
      paper_id   UUID     NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(user_id, paper_id)
    )`, 'create paper_bookmarks');

  // ── paper_request_boards ───────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS paper_request_boards (
      id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      title           VARCHAR(500) NOT NULL,
      description     TEXT,
      category        VARCHAR(100),
      exam_type       VARCHAR(100),
      year            INTEGER,
      subject         VARCHAR(100),
      requested_by    UUID,
      requester_name  VARCHAR(200) DEFAULT 'Anonymous',
      requester_email VARCHAR(200),
      upvote_count    INTEGER      DEFAULT 0,
      upvoted_by      JSONB        DEFAULT '[]',
      status          VARCHAR(50)  DEFAULT 'pending',
      admin_note      TEXT,
      created_at      TIMESTAMP    DEFAULT NOW(),
      updated_at      TIMESTAMP    DEFAULT NOW()
    )`, 'create paper_request_boards');

  // ── study_groups ───────────────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS study_groups (
      id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      name        VARCHAR(200) NOT NULL,
      description TEXT,
      paper_id    UUID,
      creator_id  UUID        NOT NULL,
      invite_code VARCHAR(20) UNIQUE,
      max_members INTEGER     DEFAULT 10,
      is_active   BOOLEAN     DEFAULT true,
      started_at  TIMESTAMP,
      status      VARCHAR(50) DEFAULT 'waiting',
      created_at  TIMESTAMP   DEFAULT NOW(),
      updated_at  TIMESTAMP   DEFAULT NOW()
    )`, 'create study_groups');

  // ── study_group_members ────────────────────────────────────────────────────
  await safeQuery(`
    CREATE TABLE IF NOT EXISTS study_group_members (
      id          UUID       PRIMARY KEY DEFAULT gen_random_uuid(),
      group_id    UUID       NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
      user_id     UUID       NOT NULL,
      score       FLOAT      DEFAULT 0,
      finished_at TIMESTAMP,
      role        VARCHAR(50) DEFAULT 'member',
      created_at  TIMESTAMP  DEFAULT NOW(),
      updated_at  TIMESTAMP  DEFAULT NOW(),
      UNIQUE(group_id, user_id)
    )`, 'create study_group_members');

  // ── Indexes ────────────────────────────────────────────────────────────────
  await safeQuery(`CREATE INDEX IF NOT EXISTS idx_papers_category_id     ON papers(category_id)`,      'idx papers.category_id');
  await safeQuery(`CREATE INDEX IF NOT EXISTS idx_papers_is_active        ON papers(is_active)`,        'idx papers.is_active');
  await safeQuery(`CREATE INDEX IF NOT EXISTS idx_papers_is_featured      ON papers(is_featured)`,      'idx papers.is_featured');
  await safeQuery(`CREATE INDEX IF NOT EXISTS idx_papers_year             ON papers(year)`,              'idx papers.year');
  await safeQuery(`CREATE INDEX IF NOT EXISTS idx_paper_questions_paper   ON paper_questions(paper_id)`,'idx paper_questions.paper_id');
  await safeQuery(`CREATE INDEX IF NOT EXISTS idx_exam_attempts_user      ON exam_attempts(user_id)`,   'idx exam_attempts.user_id');
  await safeQuery(`CREATE INDEX IF NOT EXISTS idx_exam_attempts_paper     ON exam_attempts(paper_id)`,  'idx exam_attempts.paper_id');
  await safeQuery(`CREATE INDEX IF NOT EXISTS idx_paper_bookmarks_user    ON paper_bookmarks(user_id)`, 'idx paper_bookmarks.user_id');
  await safeQuery(`CREATE INDEX IF NOT EXISTS idx_study_groups_invite     ON study_groups(invite_code)`,'idx study_groups.invite_code');

  logger.info('✅ Papers schema migration complete');
}
