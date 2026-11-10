#!/usr/bin/env node
/**
 * College Finder — Import State Cutoffs CLI (Phase 9)
 *
 * Discovers, parses, validates, and loads state counselling cutoffs
 * across engineering and 85% medical state quotas into cf_cutoffs.
 */

import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

const devEnvLocal = path.resolve(__dirname, '../../.env.dev');
const devEnvRoot = path.resolve(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { stateAdapterRegistry } from '../../src/services/college-finder/adapters/stateAdapterRegistry';
import { StateLoadResult } from '../../src/services/college-finder/adapters/types';

async function main() {
  assertAllowedDb('importStateCutoffs');

  const args = process.argv.slice(2);
  const isDryRun = args.includes('--dry-run');
  const yearArg = args.find((a) => a.startsWith('--year='))?.split('=')[1];
  const stateArg = args.find((a) => a.startsWith('--state='))?.split('=')[1];
  const streamArg = args.find((a) => a.startsWith('--stream='))?.split('=')[1] as 'Engineering' | 'Medical' | undefined;

  const yearsToProcess = yearArg ? [parseInt(yearArg, 10)] : [2025, 2024];

  console.log(`\n======================================================`);
  console.log(`College Finder — State Counselling Ingestion (Phase 9)`);
  console.log(`Mode     : ${isDryRun ? 'DRY RUN (no DB writes)' : 'LIVE LOAD'}`);
  console.log(`Years    : ${yearsToProcess.join(', ')}`);
  if (stateArg) console.log(`State    : ${stateArg}`);
  if (streamArg) console.log(`Stream   : ${streamArg}`);
  console.log(`======================================================\n`);

  let allAdapters = stateAdapterRegistry.getAllAdapters();
  if (stateArg) {
    allAdapters = allAdapters.filter((a) => a.state.toLowerCase() === stateArg.toLowerCase());
  }
  if (streamArg) {
    allAdapters = allAdapters.filter((a) => a.stream.toLowerCase() === streamArg.toLowerCase());
  }

  const results: StateLoadResult[] = [];

  for (const adapter of allAdapters) {
    console.log(`\nProcessing Adapter: [${adapter.state}] ${adapter.counsellingBody} (${adapter.stream}, Metric: ${adapter.rankKind})`);

    for (const year of yearsToProcess) {
      const descriptors = await adapter.discover(year);
      if (descriptors.length === 0) {
        console.log(`  Year ${year}: No cutoff files discovered.`);
        continue;
      }

      for (const desc of descriptors) {
        console.log(`  -> Processing file: ${path.basename(desc.filePath)} (${desc.round}, ${year})`);
        const { rawBuffer, sha256 } = await adapter.fetchOrIngest(desc);
        const rawRows = await adapter.parse(rawBuffer, desc);

        const validation = adapter.validate(rawRows);
        if (!validation.scoreVsRankSafe) {
          console.error(`     ❌ Validation Failed: Score vs Rank metric mismatch detected!`);
        }
        if (validation.rejectedRows.length > 0) {
          console.warn(`     ⚠️  Rejected ${validation.rejectedRows.length} invalid rows.`);
        }

        const loadRes = await adapter.load(rawRows, desc, { isDryRun });
        results.push(loadRes);

        console.log(
          `     ✅ Done: Parsed=${loadRes.rowsParsed}, Loaded=${loadRes.rowsLoaded}, Quarantined=${loadRes.rowsQuarantined}, SHA=${sha256.slice(0, 10)}...`
        );
      }
    }
  }

  console.log(`\n======================================================`);
  console.log(`Ingestion Summary Report (Phase 9)`);
  console.log(`======================================================`);
  console.table(
    results.map((r) => ({
      State: r.state,
      Counselling: r.counsellingBody,
      Year: r.year,
      Round: r.round,
      Parsed: r.rowsParsed,
      Loaded: r.rowsLoaded,
      Quarantined: r.rowsQuarantined,
      ImportRunId: r.importRunId ? r.importRunId.slice(0, 8) + '...' : 'N/A',
    }))
  );

  const totalLoaded = results.reduce((acc, r) => acc + r.rowsLoaded, 0);
  const totalQuarantined = results.reduce((acc, r) => acc + r.rowsQuarantined, 0);
  console.log(`Total Cutoffs Loaded: ${totalLoaded}`);
  console.log(`Total Quarantined (cf_match_candidates): ${totalQuarantined}\n`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Fatal ingestion error:', err);
    process.exit(1);
  });
