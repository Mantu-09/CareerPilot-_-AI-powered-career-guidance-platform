#!/usr/bin/env node
/**
 * test-runner.mjs
 * Wrapper so "npm test" in auth-service runs the node:test suite correctly.
 * Tests must be run from the REPO ROOT because some tests use
 *   path.resolve(cwd(), 'backend/auth-service/...')
 * This script cd's to the repo root and runs tsx --test on all CF test files.
 */
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// auth-service root → go up 2 levels: auth-service → backend → repo root (CarrierPilot)
const repoRoot = path.resolve(__dirname, '../..');

process.env.CF_USE_DEV_ENV = 'true';
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'carrierpilot_test';

const devEnvLocal = path.resolve(__dirname, '.env.dev');
const devEnvRoot = path.resolve(repoRoot, '.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

// Always enforce test DB name in test-runner so tests NEVER write to carrierpilot_dev
process.env.DB_NAME = 'carrierpilot_test';

const testsDir = path.resolve(repoRoot, 'backend/auth-service/src/__tests__/college-finder');
const testFiles = fs
  .readdirSync(testsDir)
  .filter((f) => f.endsWith('.test.ts'))
  .map((f) => `backend/auth-service/src/__tests__/college-finder/${f}`);

console.log(`\n🧪 College Finder Test Runner`);
console.log(`   Repo root  : ${repoRoot}`);
console.log(`   Total files: ${testFiles.length}\n`);

let passedCount = 0;
let failedCount = 0;
const failedFiles = [];

for (const file of testFiles) {
  process.stdout.write(`▶ Running: ${path.basename(file)} ... `);
  const start = Date.now();
  const res = spawnSync('npx', ['tsx', '--test', '--test-isolation=none', file], {
    cwd: repoRoot,
    stdio: 'pipe',
    shell: true,
    env: { ...process.env },
  });
  const duration = Date.now() - start;

  if (res.status === 0) {
    passedCount++;
    console.log(`✅ PASS (${duration}ms)`);
  } else {
    failedCount++;
    failedFiles.push(file);
    console.log(`❌ FAIL (${duration}ms)`);
    if (res.stderr) console.error(res.stderr.toString());
    if (res.stdout) console.log(res.stdout.toString());
  }
}

console.log(`\n══════════════════════════════════════════`);
console.log(`  College Finder Test Suite Summary`);
console.log(`══════════════════════════════════════════`);
console.log(`Total Files : ${testFiles.length}`);
console.log(`Passed      : ${passedCount}`);
console.log(`Failed      : ${failedCount}`);

if (failedCount > 0) {
  console.error(`\nFailed files:\n  - ${failedFiles.join('\n  - ')}`);
  process.exit(1);
} else {
  console.log(`\n🎉 ALL ${passedCount} TEST SUITES PASSED GREEN!`);
  process.exit(0);
}

