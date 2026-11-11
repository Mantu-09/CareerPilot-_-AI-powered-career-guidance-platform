import path from 'path';
import {
  runVerifyPublicClaims,
  validatePublicContentAgainstDb,
  fetchDbClaimMetrics,
  closeVerifyDb,
  DbClaimMetrics,
  ClaimCheckFailure,
  PublicClaimsReport,
} from '../../src/services/college-finder/cfPublicClaimsVerifier';

export {
  runVerifyPublicClaims,
  validatePublicContentAgainstDb,
  fetchDbClaimMetrics,
  closeVerifyDb,
  DbClaimMetrics,
  ClaimCheckFailure,
  PublicClaimsReport,
};

async function cliMain() {
  const overrides: Record<string, string> = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--override=')) {
      const spec = arg.slice('--override='.length);
      const eqIdx = spec.indexOf('=');
      if (eqIdx > 0) {
        overrides[spec.slice(0, eqIdx)] = spec.slice(eqIdx + 1);
      }
    }
  }

  const report = await runVerifyPublicClaims(overrides);
  console.log(`[verifyPublicClaims] Target DB Host: ${report.metrics.dbHost} | Database: ${report.metrics.dbName}`);
  console.log('[verifyPublicClaims] Live DB Metrics:');
  console.log(JSON.stringify(report.metrics, null, 2));
  console.log(`\n[verifyPublicClaims] Checks Run: ${report.checksRun} | Failures: ${report.failures.length}`);

  if (report.failures.length > 0) {
    for (const f of report.failures) {
      console.error(`FAIL [${f.file}] ${f.rule} -> expected: ${f.expected}, actual: ${f.actual}`);
    }
    await closeVerifyDb();
    process.exit(1);
  }

  console.log('ALL PUBLIC CLAIMS MATCH LIVE DATABASE METRICS.');
  await closeVerifyDb();
}

const isCliEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isCliEntry) {
  cliMain().catch(async (err) => {
    console.error('[verifyPublicClaims] Fatal error:', err);
    await closeVerifyDb().catch(() => {});
    process.exit(1);
  });
}
