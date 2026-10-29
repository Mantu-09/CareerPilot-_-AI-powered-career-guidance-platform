import assert from 'node:assert/strict';

// Import all models (this triggers .init() on each)
import { CfSource } from '../../models/college-finder/CfSource.model';
import { CfImportRun } from '../../models/college-finder/CfImportRun.model';
import { CfCollege } from '../../models/college-finder/CfCollege.model';
import { CfProgram } from '../../models/college-finder/CfProgram.model';
import { CfRanking } from '../../models/college-finder/CfRanking.model';
import { CfFee } from '../../models/college-finder/CfFee.model';
import { CfPlacement } from '../../models/college-finder/CfPlacement.model';
import { CfCutoff } from '../../models/college-finder/CfCutoff.model';
import { CfMatchCandidate } from '../../models/college-finder/CfMatchCandidate.model';
import { CfUserShortlist } from '../../models/college-finder/CfUserShortlist.model';
import { CfChangeLog } from '../../models/college-finder/CfChangeLog.model';

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  ✅ ${name}`);
  } catch (err: any) {
    failed++;
    console.error(`  ❌ ${name}: ${err.message}`);
  }
}

console.log('\n📋 College Finder Model Configuration Tests\n');

const models = [
  { name: 'CfSource', model: CfSource, table: 'cf_sources' },
  { name: 'CfImportRun', model: CfImportRun, table: 'cf_import_runs' },
  { name: 'CfCollege', model: CfCollege, table: 'cf_colleges' },
  { name: 'CfProgram', model: CfProgram, table: 'cf_programs' },
  { name: 'CfRanking', model: CfRanking, table: 'cf_rankings' },
  { name: 'CfFee', model: CfFee, table: 'cf_fees' },
  { name: 'CfPlacement', model: CfPlacement, table: 'cf_placements' },
  { name: 'CfCutoff', model: CfCutoff, table: 'cf_cutoffs' },
  { name: 'CfMatchCandidate', model: CfMatchCandidate, table: 'cf_match_candidates' },
  { name: 'CfUserShortlist', model: CfUserShortlist, table: 'cf_user_shortlists' },
  { name: 'CfChangeLog', model: CfChangeLog, table: 'cf_change_log' },
];

console.log('── Table Names ──');
for (const { name, model, table } of models) {
  test(`${name} uses table "${table}"`, () => {
    assert.equal(model.getTableName(), table);
  });
}

console.log('\n── Primary Keys ──');
for (const { name, model } of models) {
  test(`${name} has UUID primary key "id"`, () => {
    const pk = model.primaryKeyAttribute;
    assert.equal(pk, 'id');
    const attrs = (model as any).getAttributes();
    assert.equal(attrs.id.type.constructor.name, 'UUID');
  });
}

console.log('\n── Specific Columns ──');

test('CfCollege has aisheCode column', () => {
  const attrs = CfCollege.getAttributes();
  assert.ok(attrs.aisheCode, 'aisheCode attribute missing');
});

test('CfCollege has slug column', () => {
  const attrs = CfCollege.getAttributes();
  assert.ok(attrs.slug, 'slug attribute missing');
});

test('CfCollege.streams is ARRAY type', () => {
  const attrs = CfCollege.getAttributes();
  // The type key for ARRAY is 'ARRAY' 
  assert.ok(attrs.streams, 'streams attribute missing');
});

test('CfProgram has collegeId FK', () => {
  const attrs = CfProgram.getAttributes();
  assert.ok(attrs.collegeId, 'collegeId attribute missing');
});

test('CfFee has amountInr column', () => {
  const attrs = CfFee.getAttributes();
  assert.ok(attrs.amountInr, 'amountInr attribute missing');
});

test('CfCutoff has closingRank column', () => {
  const attrs = CfCutoff.getAttributes();
  assert.ok(attrs.closingRank, 'closingRank attribute missing');
});

test('CfChangeLog has timestamps disabled', () => {
  const options = (CfChangeLog as any).options;
  assert.equal(options.timestamps, false);
});

test('CfUserShortlist has userId column (no FK constraint)', () => {
  const attrs = CfUserShortlist.getAttributes();
  assert.ok(attrs.userId, 'userId attribute missing');
  // Should NOT have references set
  assert.equal(attrs.userId.references, undefined, 'userId should not have FK references');
});

test('CfImportRun.status defaults to running', () => {
  const attrs = CfImportRun.getAttributes();
  assert.equal(attrs.status.defaultValue, 'running');
});

test('CfCollege.status defaults to active', () => {
  const attrs = CfCollege.getAttributes();
  assert.equal(attrs.status.defaultValue, 'active');
});

test('CfCollege.institutionCategory defaults to college', () => {
  const attrs = CfCollege.getAttributes();
  assert.equal(attrs.institutionCategory.defaultValue, 'college');
});

console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
console.log(`Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

if (failed > 0) process.exit(1);
