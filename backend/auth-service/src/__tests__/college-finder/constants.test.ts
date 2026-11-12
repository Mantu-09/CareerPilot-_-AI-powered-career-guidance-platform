import assert from 'node:assert/strict';
import {
  CF_STREAMS,
  CF_INSTITUTION_CATEGORIES,
  CF_DEGREE_LEVELS,
  CF_FEE_TYPES,
  CF_STUDENT_CATEGORIES,
  CF_VERIFIED_STATUSES,
  CF_COLLEGE_STATUSES,
  CF_SOURCE_TYPES,
  CF_IMPORT_STATUSES,
  CF_MATCH_STATUSES,
  CF_STREAMS_SOURCES,
  CF_CHANGE_ACTIONS,
  INDIAN_STATES_UTS,
  STATE_ALIAS_MAP,
  normalizeStateName,
} from '../../models/college-finder/constants';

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

console.log('\n📋 College Finder Constants Tests\n');

console.log('── Enum Arrays ──');

test('CF_STREAMS has 8 entries', () => {
  assert.equal(CF_STREAMS.length, 8);
});

test('CF_STREAMS includes engineering', () => {
  assert.ok(CF_STREAMS.includes('engineering'));
});

test('CF_STREAMS includes other', () => {
  assert.ok(CF_STREAMS.includes('other'));
});

test('CF_INSTITUTION_CATEGORIES has 3 entries', () => {
  assert.equal(CF_INSTITUTION_CATEGORIES.length, 3);
});

test('CF_DEGREE_LEVELS has 6 entries', () => {
  assert.equal(CF_DEGREE_LEVELS.length, 6);
});

test('CF_FEE_TYPES has 4 entries', () => {
  assert.equal(CF_FEE_TYPES.length, 4);
});

test('CF_STUDENT_CATEGORIES has 6 entries', () => {
  assert.equal(CF_STUDENT_CATEGORIES.length, 6);
});

test('CF_VERIFIED_STATUSES has 4 entries', () => {
  assert.equal(CF_VERIFIED_STATUSES.length, 4);
});

test('CF_VERIFIED_STATUSES includes official_source', () => {
  assert.ok(CF_VERIFIED_STATUSES.includes('official_source'));
});

test('CF_COLLEGE_STATUSES has 3 entries', () => {
  assert.equal(CF_COLLEGE_STATUSES.length, 3);
  assert.ok(CF_COLLEGE_STATUSES.includes('duplicate'));
});

test('CF_SOURCE_TYPES has 7 entries', () => {
  assert.equal(CF_SOURCE_TYPES.length, 7);
});

test('CF_IMPORT_STATUSES has 3 entries', () => {
  assert.equal(CF_IMPORT_STATUSES.length, 3);
});

test('CF_MATCH_STATUSES has 3 entries', () => {
  assert.equal(CF_MATCH_STATUSES.length, 3);
});

test('CF_STREAMS_SOURCES has 2 entries', () => {
  assert.equal(CF_STREAMS_SOURCES.length, 2);
});

test('CF_CHANGE_ACTIONS has 5 entries', () => {
  assert.equal(CF_CHANGE_ACTIONS.length, 5);
});

console.log('\n── Indian States/UTs ──');

test('INDIAN_STATES_UTS has 36 entries', () => {
  assert.equal(INDIAN_STATES_UTS.length, 36);
});

test('includes all 28 states', () => {
  const states = [
    'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar',
    'chhattisgarh', 'goa', 'gujarat', 'haryana',
    'himachal pradesh', 'jharkhand', 'karnataka', 'kerala',
    'madhya pradesh', 'maharashtra', 'manipur', 'meghalaya',
    'mizoram', 'nagaland', 'odisha', 'punjab',
    'rajasthan', 'sikkim', 'tamil nadu', 'telangana',
    'tripura', 'uttar pradesh', 'uttarakhand', 'west bengal',
  ];
  for (const s of states) {
    assert.ok((INDIAN_STATES_UTS as readonly string[]).includes(s), `Missing state: ${s}`);
  }
});

test('includes all 8 UTs', () => {
  const uts = [
    'andaman and nicobar islands', 'chandigarh',
    'dadra and nagar haveli and daman and diu',
    'delhi', 'jammu and kashmir', 'ladakh', 'lakshadweep', 'puducherry',
  ];
  for (const ut of uts) {
    assert.ok((INDIAN_STATES_UTS as readonly string[]).includes(ut), `Missing UT: ${ut}`);
  }
});

test('no duplicates in INDIAN_STATES_UTS', () => {
  const unique = new Set(INDIAN_STATES_UTS);
  assert.equal(unique.size, INDIAN_STATES_UTS.length);
});

console.log('\n── State Alias Map ──');

test('STATE_ALIAS_MAP is a non-empty object', () => {
  assert.ok(Object.keys(STATE_ALIAS_MAP).length > 0);
});

test('all alias values are valid canonical states', () => {
  for (const [alias, canonical] of Object.entries(STATE_ALIAS_MAP)) {
    assert.ok(
      (INDIAN_STATES_UTS as readonly string[]).includes(canonical),
      `Alias "${alias}" maps to invalid state "${canonical}"`
    );
  }
});

console.log('\n── normalizeStateName() ──');

test('returns canonical name for exact match', () => {
  assert.equal(normalizeStateName('odisha'), 'odisha');
});

test('returns canonical name for case-insensitive match', () => {
  assert.equal(normalizeStateName('ODISHA'), 'odisha');
  assert.equal(normalizeStateName('Tamil Nadu'), 'tamil nadu');
});

test('handles extra whitespace', () => {
  assert.equal(normalizeStateName('  tamil   nadu  '), 'tamil nadu');
});

test('maps Orissa to Odisha', () => {
  assert.equal(normalizeStateName('Orissa'), 'odisha');
});

test('maps Pondicherry to Puducherry', () => {
  assert.equal(normalizeStateName('Pondicherry'), 'puducherry');
});

test('maps Uttaranchal to Uttarakhand', () => {
  assert.equal(normalizeStateName('Uttaranchal'), 'uttarakhand');
});

test('maps J&K variants', () => {
  assert.equal(normalizeStateName('J&K'), 'jammu and kashmir');
  assert.equal(normalizeStateName('Jammu & Kashmir'), 'jammu and kashmir');
});

test('maps NCT of Delhi to Delhi', () => {
  assert.equal(normalizeStateName('NCT of Delhi'), 'delhi');
  assert.equal(normalizeStateName('New Delhi'), 'delhi');
});

test('maps A&N Islands variants', () => {
  assert.equal(normalizeStateName('A&N Islands'), 'andaman and nicobar islands');
  assert.equal(normalizeStateName('Andaman & Nicobar Islands'), 'andaman and nicobar islands');
});

test('maps Dadra variants', () => {
  assert.equal(normalizeStateName('Dadra and Nagar Haveli'), 'dadra and nagar haveli and daman and diu');
  assert.equal(normalizeStateName('Daman and Diu'), 'dadra and nagar haveli and daman and diu');
  assert.equal(normalizeStateName('Daman & Diu'), 'dadra and nagar haveli and daman and diu');
});

test('maps AISHE "The Dadra and Nagar Haveli and Daman and Diu" (23 rows in real file)', () => {
  assert.equal(
    normalizeStateName('The Dadra and Nagar Haveli and Daman and Diu'),
    'dadra and nagar haveli and daman and diu',
    '"The Dadra..." is the official AISHE name for this UT',
  );
});

test('maps common abbreviations', () => {
  assert.equal(normalizeStateName('MP'), 'madhya pradesh');
  assert.equal(normalizeStateName('UP'), 'uttar pradesh');
  assert.equal(normalizeStateName('AP'), 'andhra pradesh');
  assert.equal(normalizeStateName('HP'), 'himachal pradesh');
});

test('maps common misspellings', () => {
  assert.equal(normalizeStateName('Chattisgarh'), 'chhattisgarh');
  assert.equal(normalizeStateName('Telengana'), 'telangana');
  assert.equal(normalizeStateName('TamilNadu'), 'tamil nadu');
});

test('returns null for unrecognized input', () => {
  assert.equal(normalizeStateName('Narnia'), null);
  assert.equal(normalizeStateName(''), null);
});

console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
console.log(`Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

if (failed > 0) process.exit(1);
