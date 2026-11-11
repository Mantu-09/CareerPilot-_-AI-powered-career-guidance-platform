import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import {
  runVerifyPublicClaims,
  validatePublicContentAgainstDb,
  closeVerifyDb,
  PublicClaimsReport,
} from '../../../scripts/college-finder/verifyPublicClaims';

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
    assert.equal(metrics.placementsDistinctColleges, 50, 'Placements distinct institutions must equal 50');
    assert.equal(metrics.accreditationsDistinctColleges, 38, 'Accreditations distinct institutions must equal 38');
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
        mutated: cleanLlms.replace('768-dim', '1536-dim'),
      },
      {
        label: '45 institutions accreditation claim',
        mutated: cleanLlms.replace('45 accreditation records in `cf_accreditations` covering 38 distinct institutions', '45 institutional accreditations in `cf_accreditations`'),
      },
      {
        label: '150 institutions placement claim',
        mutated: cleanLlms.replace('50 distinct institutions (150 3-year graduating cohort placement salary records', '150 institutions (150 placement salary records'),
      },
      {
        label: 'wrong cutoff count (306,835)',
        mutated: cleanLlms.replace('310,295 rows', '306,835 rows'),
      },
      {
        label: 'MCC labeled verified',
        mutated: cleanLlms.replace('1,270 allotment-derived unverified rows', '1,270 verified allotment rows'),
      },
    ];

    for (const variant of badVariants) {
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
});
