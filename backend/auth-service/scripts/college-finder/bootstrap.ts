#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) {
  dotenv.config({ path: devEnvLocal, override: true });
} else if (fs.existsSync(devEnvRoot)) {
  dotenv.config({ path: devEnvRoot, override: true });
}


process.env.CF_DB_BOOTSTRAP = 'true';

import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  assertAllowedDb('bootstrap');

  const seqModule = require('../../src/config/database');
  const seq = seqModule.default ?? seqModule;
  seq.options.logging = false;

  await seq.authenticate();
  console.log('✅ Connected to database');

  const User = (await import('../../src/models/User.model')).default;
  await User.sync();
  console.log('✅ Users table initialized');

  const { initCollegeFinderDb } = await import('../../src/models/college-finder/index');
  await initCollegeFinderDb(seq);
  console.log('✅ College Finder bootstrap complete.');
  await seq.close();
}

main().catch(err => {
  console.error('❌ Bootstrap failed:', err);
  process.exit(1);
});
