import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });
const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { selectRows, assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  assertAllowedDb('Step 12 DB Size Report');

  const seqModule = require('../../src/config/database');
  const seq = seqModule.default ?? seqModule;
  seq.options.logging = false;

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('       PART C — STEP 12 DATABASE & INDEX SIZES         ');
  console.log('═══════════════════════════════════════════════════════\n');

  // 1. Total Database Size
  const [dbSize] = await selectRows<{ db_name: string; total_db_size: string; raw_bytes: number }>(
    seq,
    `SELECT 
       current_database() as db_name,
       pg_size_pretty(pg_database_size(current_database())) as total_db_size,
       pg_database_size(current_database())::bigint as raw_bytes`
  );
  console.log(`Database "${dbSize.db_name}" Total Size: ${dbSize.total_db_size} (${dbSize.raw_bytes.toLocaleString()} bytes)\n`);

  // 2. Size of each cf_* table
  console.log('Size of each cf_* table (data, indexes, total):');
  const tableSizes = await selectRows<{
    table_name: string;
    row_count_estimate: number;
    table_size: string;
    index_size: string;
    total_size: string;
    total_bytes: number;
  }>(
    seq,
    `SELECT 
       relname as table_name,
       reltuples::bigint as row_count_estimate,
       pg_size_pretty(pg_relation_size(c.oid)) as table_size,
       pg_size_pretty(pg_indexes_size(c.oid)) as index_size,
       pg_size_pretty(pg_total_relation_size(c.oid)) as total_size,
       pg_total_relation_size(c.oid)::bigint as total_bytes
     FROM pg_class c
     JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'public' 
       AND c.relkind = 'r' 
       AND c.relname LIKE 'cf_%'
     ORDER BY total_bytes DESC`
  );
  console.table(tableSizes);

  // 3. 15 largest cf_* indexes
  console.log('\n15 Largest cf_* indexes:');
  const largestIndexes = await selectRows<{
    index_name: string;
    table_name: string;
    index_size: string;
    index_bytes: number;
    over_10mb: boolean;
  }>(
    seq,
    `SELECT 
       i.relname as index_name,
       t.relname as table_name,
       pg_size_pretty(pg_relation_size(i.oid)) as index_size,
       pg_relation_size(i.oid)::bigint as index_bytes,
       (pg_relation_size(i.oid) > 10 * 1024 * 1024) as over_10mb
     FROM pg_class i
     JOIN pg_index x ON x.indexrelid = i.oid
     JOIN pg_class t ON t.oid = x.indrelid
     JOIN pg_namespace n ON n.oid = i.relnamespace
     WHERE n.nspname = 'public' 
       AND i.relkind = 'i' 
       AND t.relname LIKE 'cf_%'
     ORDER BY index_bytes DESC
     LIMIT 15`
  );
  console.table(largestIndexes);

  // Filter any index over 10 MB
  const over10MB = largestIndexes.filter(idx => idx.over_10mb);
  console.log(`\nIndexes over 10 MB: ${over10MB.length}`);
  if (over10MB.length > 0) {
    console.table(over10MB);
  } else {
    console.log('None of the cf_* indexes exceed 10 MB.');
  }

  await seq.close();
}

main().catch(err => {
  console.error('Step 12 DB size query failed:', err);
  process.exit(1);
});
