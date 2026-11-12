import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  runVerifyPublicClaims,
  validatePublicContentAgainstDb,
  closeVerifyDb,
  PublicClaimsReport,
} from '../../services/college-finder/cfPublicClaimsVerifier';

describe('Suite 45: Public Claims vs Live Database Metrics Reconciliation', () => {
  let cachedReport: PublicClaimsReport | null = null;

  after(async () => {
    await closeVerifyDb();
  });

  it('1. All public docs, llms files, PROMOTE.md, postbuild.js, and frontend copy match live database metrics', async () => {
    cachedReport = await runVerifyPublicClaims();
    const { metrics, checksRun, failures } = cachedReport;

    assert.ok(checksRun >= 190, `Expected >= 190 claim checks, got ${checksRun}`);
    assert.equal(metrics.embeddingDimension, 768, 'pgvector embedding column must be vector(768)');
    assert.ok(metrics.placementsDistinctColleges > 0, 'Placements distinct institutions must be > 0');
    assert.ok(metrics.accreditationsDistinctColleges > 0, 'Accreditations distinct institutions must be > 0');
    assert.equal(
      failures.length,
      0,
      `Public claims mismatch(es) found:\n${failures
        .map((f) => `  [${f.file}] ${f.rule} -> expected: ${f.expected}, actual: ${f.actual}`)
        .join('\n')}`
    );
  });

  it('2. Validator fails when stale or misleading claims (1536-dim, 45 institutions accreditation, 150 institutions placements, wrong counts, MCC verified) are injected', async () => {
    if (!cachedReport) {
      cachedReport = await runVerifyPublicClaims();
    }
    const llmsPath = path.resolve(process.cwd(), 'frontend/public/llms.txt');
    const cleanLlms = fs.readFileSync(llmsPath, 'utf8');

    const badVariants: Array<{ label: string; mutated: string }> = [
      {
        label: '1536-dim claim',
        mutated: cleanLlms.replace(/768-dim/i, '1536-dim'),
      },
      {
        label: '45 institutions accreditation claim',
        mutated: cleanLlms.replace(
          /\d[\d,]*\s+accreditation records in `cf_accreditations` covering \d+ distinct institutions/i,
          '45 institutional accreditations in `cf_accreditations`'
        ),
      },
      {
        label: '150 institutions placement claim',
        mutated: cleanLlms.replace(
          /\d+\s+distinct institutions \(\d[\d,]* 3-year graduating cohort placement salary records/i,
          '150 institutions (150 placement salary records'
        ),
      },
      {
        label: 'wrong cutoff count (306,835)',
        mutated: cleanLlms.replace(/[\d,]+\s+rows across/i, '306,835 rows across'),
      },
      {
        label: 'MCC labeled verified',
        mutated: cleanLlms.replace(/1,270 allotment-derived unverified rows/i, '1,270 verified allotment rows'),
      },
      {
        label: '100% grounding offline claim',
        mutated: `${cleanLlms}\n- Grounding Pass Rate: 100% grounding (p50 = 50ms)\n`,
      },
      {
        label: 'user-facing verified wording claim',
        mutated: `${cleanLlms}\n- Notice: Backed by verified government records.\n`,
      },
    ];

    for (const variant of badVariants) {
      assert.notEqual(variant.mutated, cleanLlms, `Mutation "${variant.label}" did not change llms.txt text`);
      const res = validatePublicContentAgainstDb(
        { 'frontend/public/llms.txt': variant.mutated },
        cachedReport.metrics
      );
      assert.ok(
        res.failures.length > 0,
        `Expected validator to fail on injected mismatch "${variant.label}", but got 0 failures`
      );
    }
  });

  it('3. Reading from a temporary copy of llms.txt with an injected wrong count fails runVerifyPublicClaims()', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-claims-neg-'));
    try {
      const cleanLlmsPath = path.resolve(process.cwd(), 'frontend/public/llms.txt');
      const cleanLlms = fs.readFileSync(cleanLlmsPath, 'utf8');
      const poisoned = cleanLlms.replace(/Cutoffs(?:\*\*)?:\s+[\d,]+\s+rows/i, 'Cutoffs**: 999,999 rows');
      assert.notEqual(poisoned, cleanLlms, 'Temp copy mutation must alter llms.txt');

      const tmpLlmsPath = path.join(tmpDir, 'llms.txt');
      fs.writeFileSync(tmpLlmsPath, poisoned, 'utf8');

      const negReport = await runVerifyPublicClaims({ 'frontend/public/llms.txt': tmpLlmsPath });
      assert.ok(
        negReport.failures.some((f) => f.file === 'frontend/public/llms.txt' && /999,999/.test(f.actual)),
        `Expected failure citing injected 999,999 in temp copy, got: ${JSON.stringify(negReport.failures)}`
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
