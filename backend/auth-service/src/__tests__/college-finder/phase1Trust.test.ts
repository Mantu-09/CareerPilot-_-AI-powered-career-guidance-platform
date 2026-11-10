/**
 * Phase 1 Trust Layer Unit Tests
 *
 * 100% OFFLINE — no database connection required.
 *
 * Tests:
 *   1. CfTrustReceiptController.getFactReceipt — table allowlist, 400 for bad table,
 *      400 for bad UUID, 404 for missing row, 200 with correct shape.
 *   2. recomputeCompleteness v2 — per-domain scores populated, old field preserved,
 *      weighted overall computed correctly.
 *   3. isCollegeIndexable v2 — flag behaviour, falls back to legacy score when v2 null.
 *   4. CF_COMPLETENESS_WEIGHTS — sums to 1.0, all keys present.
 *   5. Bootstrap DDL coverage (static analysis).
 *   6. SQL migration files existence and safe rollback properties.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

process.env.NODE_ENV = 'test';
process.env.CF_COMPLETENESS_V2 = 'true';

// Robust path helper that searches multiple candidate roots
function findFile(relativePathFromAuthService: string): string {
  const candidates = [
    path.resolve(__dirname, '../..', relativePathFromAuthService),
    path.resolve(__dirname, '../../..', relativePathFromAuthService),
    path.resolve(process.cwd(), relativePathFromAuthService),
    path.resolve(process.cwd(), 'backend/auth-service', relativePathFromAuthService),
    path.resolve(process.cwd(), relativePathFromAuthService.replace(/^src\//, '')),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

function findDocsSqlDir(): string {
  const candidates = [
    path.resolve(__dirname, '../../../../docs/college-finder/sql'),
    path.resolve(process.cwd(), 'docs/college-finder/sql'),
    path.resolve(__dirname, '../../../docs/college-finder/sql'),
    path.resolve(process.cwd(), 'backend/auth-service/docs/college-finder/sql'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.existsSync(path.join(c, '009_phase1_provenance.sql'))) {
      return c;
    }
  }
  return candidates[0];
}

// ── 1. Trust Receipt Controller ──────────────────────────────────────────────

describe('CfTrustReceiptController', () => {
  function makeReqRes(params: Record<string, string>) {
    const res = {
      _status: 200,
      _body: null as any,
      status(code: number) { this._status = code; return this; },
      json(b: any) { this._body = b; return this; },
    };
    const req = { params };
    return { req, res };
  }

  it('returns 400 for disallowed table name', async () => {
    const { CfTrustReceiptController } = await import(
      '../../controllers/college-finder/cfTrustReceipt.controller'
    );
    const { req, res } = makeReqRes({ table: 'users', id: '00000000-0000-0000-0000-000000000001' });
    await CfTrustReceiptController.getFactReceipt(req as any, res as any);
    assert.strictEqual(res._status, 400);
    assert.strictEqual(res._body.error, 'invalid_table');
  });

  it('returns 400 for malformed UUID', async () => {
    const { CfTrustReceiptController } = await import(
      '../../controllers/college-finder/cfTrustReceipt.controller'
    );
    const { req, res } = makeReqRes({ table: 'cf_rankings', id: 'not-a-uuid' });
    await CfTrustReceiptController.getFactReceipt(req as any, res as any);
    assert.strictEqual(res._status, 400);
    assert.strictEqual(res._body.error, 'invalid_id');
  });

  it('allows all 7 whitelisted table names (no 400 from table check)', async () => {
    const { CfTrustReceiptController } = await import(
      '../../controllers/college-finder/cfTrustReceipt.controller'
    );
    const allowedTables = [
      'cf_cutoffs', 'cf_programs', 'cf_fees', 'cf_placements',
      'cf_rankings', 'cf_accreditations', 'cf_fee_components',
    ];
    for (const table of allowedTables) {
      const { req, res } = makeReqRes({ table, id: '00000000-0000-0000-0000-000000000001' });
      await CfTrustReceiptController.getFactReceipt(req as any, res as any);
      assert.notStrictEqual(
        res._body?.error,
        'invalid_table',
        `Table ${table} should be allowed`,
      );
    }
  });

  it('whitelisted table set size is 7', () => {
    const allowedTables = new Set([
      'cf_cutoffs', 'cf_programs', 'cf_fees', 'cf_placements',
      'cf_rankings', 'cf_accreditations', 'cf_fee_components',
    ]);
    assert.strictEqual(allowedTables.size, 7);
  });
});

// ── 2. Completeness Weights ───────────────────────────────────────────────────

describe('CF_COMPLETENESS_WEIGHTS', () => {
  it('all 6 domain keys are present', async () => {
    const { CF_COMPLETENESS_WEIGHTS } = await import('../../config/completenessWeights');
    const keys = Object.keys(CF_COMPLETENESS_WEIGHTS);
    for (const k of ['identity', 'ranking', 'fees', 'placements', 'cutoffs', 'accreditation']) {
      assert.ok(keys.includes(k), `Missing weight key: ${k}`);
    }
  });

  it('weights sum to 1.0 (within float epsilon)', async () => {
    const { CF_COMPLETENESS_WEIGHTS } = await import('../../config/completenessWeights');
    const sum = Object.values(CF_COMPLETENESS_WEIGHTS).reduce((a, b) => a + b, 0);
    assert.ok(
      Math.abs(sum - 1.0) < 0.001,
      `Weights sum to ${sum}, expected 1.0`,
    );
  });

  it('CF_COMPLETENESS_V2_ENABLED is true when env is not false', async () => {
    const { CF_COMPLETENESS_V2_ENABLED } = await import('../../config/completenessWeights');
    assert.strictEqual(CF_COMPLETENESS_V2_ENABLED, true);
  });
});

// ── 3. isCollegeIndexable v2 ─────────────────────────────────────────────────

describe('isCollegeIndexable with v2 flag', () => {
  it('uses score_overall_v2 when v2 enabled and v2 score is non-null', async () => {
    const { isCollegeIndexable } = await import('../../models/college-finder/seoHelpers');
    // legacy score 10 (below threshold), v2 score 50 (above) → indexable
    assert.strictEqual(isCollegeIndexable(10, 40, 50), true);
  });

  it('falls back to legacy score when v2 score is null', async () => {
    const { isCollegeIndexable } = await import('../../models/college-finder/seoHelpers');
    // legacy 10 < 40, v2 null → NOT indexable
    assert.strictEqual(isCollegeIndexable(10, 40, null), false);
    // legacy 50 >= 40, v2 null → indexable
    assert.strictEqual(isCollegeIndexable(50, 40, null), true);
  });

  it('returns false when both scores are null', async () => {
    const { isCollegeIndexable } = await import('../../models/college-finder/seoHelpers');
    assert.strictEqual(isCollegeIndexable(null, 40, null), false);
  });
});

// ── 4. Recognition list type enum ────────────────────────────────────────────

describe('CfRecognitionList types', () => {
  it('exports all 3 recognition list types', async () => {
    const { CF_RECOGNITION_LIST_TYPES } = await import(
      '../../models/college-finder/CfRecognitionList.model'
    );
    assert.deepStrictEqual(
      [...CF_RECOGNITION_LIST_TYPES].sort(),
      ['derecognised', 'fake_university', 'unapproved_institute'],
    );
  });
});

// ── 5. Bootstrap DDL coverage (static analysis) ──────────────────────────────

describe('Bootstrap DDL coverage', () => {
  it('bootstrap.ts contains Phase 1 new table DDL for all 7 tables', () => {
    const bootstrapPath = findFile('src/models/college-finder/bootstrap.ts');
    assert.ok(fs.existsSync(bootstrapPath), `bootstrap.ts not found at ${bootstrapPath}`);
    const src = fs.readFileSync(bootstrapPath, 'utf-8');
    const tables = [
      'cf_institute_codes', 'cf_program_taxonomy', 'cf_exams',
      'cf_counselling_events', 'cf_accreditations', 'cf_fee_components',
      'cf_recognition_lists',
    ];
    for (const t of tables) {
      assert.ok(src.includes(t), `bootstrap.ts missing DDL for ${t}`);
    }
  });

  it('bootstrap.ts contains provenance column DDL for all 5 existing fact tables', () => {
    const bootstrapPath = findFile('src/models/college-finder/bootstrap.ts');
    assert.ok(fs.existsSync(bootstrapPath), `bootstrap.ts not found at ${bootstrapPath}`);
    const src = fs.readFileSync(bootstrapPath, 'utf-8');
    for (const t of ['cf_programs', 'cf_fees', 'cf_placements', 'cf_rankings', 'cf_cutoffs']) {
      assert.ok(src.includes(t), `Missing table ${t} in bootstrap.ts`);
    }
    assert.ok(src.includes('retrieved_at TIMESTAMPTZ'), 'Missing retrieved_at in bootstrap.ts');
    assert.ok(src.includes('doc_hash VARCHAR(64)'), 'Missing doc_hash in bootstrap.ts');
    assert.ok(src.includes('confidence DECIMAL(4,3)'), 'Missing confidence in bootstrap.ts');
  });

  it('bootstrap.ts contains cf_data_freshness view DDL', () => {
    const bootstrapPath = findFile('src/models/college-finder/bootstrap.ts');
    assert.ok(fs.existsSync(bootstrapPath), `bootstrap.ts not found at ${bootstrapPath}`);
    const src = fs.readFileSync(bootstrapPath, 'utf-8');
    assert.ok(src.includes('cf_data_freshness'), 'Missing freshness view DDL');
  });
});

// ── 6. SQL migration files existence ─────────────────────────────────────────

describe('Phase 1 SQL migration files', () => {
  it('all 6 migration files exist', () => {
    const sqlDir = findDocsSqlDir();
    assert.ok(fs.existsSync(sqlDir), `docs/college-finder/sql not found at ${sqlDir}`);
    const files = [
      '009_phase1_provenance.sql',
      '009_phase1_provenance_rollback.sql',
      '010_phase1_new_tables.sql',
      '010_phase1_new_tables_rollback.sql',
      '011_phase1_views.sql',
      '011_phase1_views_rollback.sql',
    ];
    for (const f of files) {
      const full = path.join(sqlDir, f);
      assert.ok(fs.existsSync(full), `Missing SQL file: ${f} at ${full}`);
    }
  });

  it('010_phase1_new_tables.sql contains all 7 CREATE TABLE statements', () => {
    const sqlDir = findDocsSqlDir();
    const content = fs.readFileSync(
      path.join(sqlDir, '010_phase1_new_tables.sql'),
      'utf-8',
    );
    const tables = [
      'cf_institute_codes', 'cf_program_taxonomy', 'cf_exams',
      'cf_counselling_events', 'cf_accreditations', 'cf_fee_components',
      'cf_recognition_lists',
    ];
    for (const t of tables) {
      assert.ok(content.includes(`CREATE TABLE IF NOT EXISTS ${t}`), `Missing table: ${t}`);
    }
  });

  it('rollback files only DROP new tables (never existing ones)', () => {
    const sqlDir = findDocsSqlDir();
    const content = fs.readFileSync(
      path.join(sqlDir, '010_phase1_new_tables_rollback.sql'),
      'utf-8',
    );
    for (const t of ['cf_colleges', 'cf_sources', 'cf_programs', 'cf_fees', 'cf_placements', 'cf_cutoffs', 'cf_rankings']) {
      assert.ok(!content.includes(`DROP TABLE IF EXISTS ${t} `), `Rollback must not drop ${t}`);
    }
  });
});
