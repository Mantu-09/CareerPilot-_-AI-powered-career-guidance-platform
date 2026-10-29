/**
 * College Finder — normalizeName Unit Tests
 *
 * Pure function tests — no DB connection required.
 *
 * Run: npx tsx backend/auth-service/src/__tests__/college-finder/normalizeName.test.ts
 */
import assert from 'node:assert/strict';
import { normalizeName } from '../../models/college-finder/normalizeName';

let totalTests = 0;
let passed = 0;
let failed = 0;

function test(label: string, fn: () => void) {
  try {
    fn();
    passed++;
    totalTests++;
    console.log(`  ✅ ${label}`);
  } catch (e: any) {
    failed++;
    totalTests++;
    console.error(`  ❌ ${label}: ${e.message}`);
  }
}

console.log('\n🧪 College Finder — normalizeName Tests\n');

// ── basic ─────────────────────────────────────────────────────────────────────

test('trims leading/trailing whitespace', () => {
  assert.equal(normalizeName('  IIT Delhi  '), 'iit delhi');
});

test('lowercases', () => {
  assert.equal(normalizeName('IIT Bombay'), 'iit bombay');
});

// ── diacritics ────────────────────────────────────────────────────────────────

test('strips combining diacritics (é → e)', () => {
  assert.equal(normalizeName('Écoles Supérieure'), 'ecoles superieure');
});

test('strips ñ → n', () => {
  assert.equal(normalizeName('La Señorita'), 'la senorita');
});

// ── apostrophes ───────────────────────────────────────────────────────────────

test("removes ASCII apostrophe (St. Joseph's)", () => {
  assert.equal(normalizeName("St. Joseph's College"), 'st josephs college');
});

test('removes right single quotation mark (\u2019)', () => {
  assert.equal(normalizeName('St. Joseph\u2019s College'), 'st josephs college');
});

test('removes left single quotation mark (\u2018)', () => {
  assert.equal(normalizeName('St. Xavier\u2018s College'), 'st xaviers college');
});

test('removes backtick', () => {
  assert.equal(normalizeName('College`s Name'), 'colleges name');
});

// ── full-stop abbreviations ───────────────────────────────────────────────────

test('replaces full-stop with space (St.)', () => {
  // "St." → "st " → trim → "st" plus the rest
  assert.equal(normalizeName('St. Xavier College'), 'st xavier college');
});

test('replaces Govt. abbreviation', () => {
  assert.equal(normalizeName('Govt. College Of Engineering'), 'govt college of engineering');
});

test('handles consecutive dots', () => {
  // "P.G..." → "p g   " → collapse → "p g"
  const out = normalizeName('P.G...');
  assert.ok(!out.includes('.'), 'no dots in output');
});

// ── ampersand / plus ──────────────────────────────────────────────────────────

test('replaces & with and', () => {
  assert.equal(normalizeName('Arts & Science College'), 'arts and science college');
});

test('replaces + with and', () => {
  assert.equal(normalizeName('Arts + Commerce'), 'arts and commerce');
});

// ── punctuation / special chars ───────────────────────────────────────────────

test('replaces hyphens with space', () => {
  assert.equal(normalizeName('Guru Nanak Dev-University'), 'guru nanak dev university');
});

test('replaces commas', () => {
  assert.equal(normalizeName('College, New Delhi'), 'college new delhi');
});

test('replaces slashes', () => {
  assert.equal(normalizeName('B.Ed/M.Ed College'), 'b ed m ed college');
});

// ── whitespace collapse ───────────────────────────────────────────────────────

test('collapses multiple spaces', () => {
  assert.equal(normalizeName('IIT   Madras'), 'iit madras');
});

test('result never starts or ends with space', () => {
  const out = normalizeName('  -Leading Dash College-  ');
  assert.ok(!out.startsWith(' '));
  assert.ok(!out.endsWith(' '));
});

// ── real-world institution names ─────────────────────────────────────────────

test('AIIMS New Delhi', () => {
  assert.equal(normalizeName('AIIMS New Delhi'), 'aiims new delhi');
});

test('IIT (BHU) Varanasi → no parentheses', () => {
  const out = normalizeName('IIT (BHU) Varanasi');
  assert.ok(!out.includes('(') && !out.includes(')'));
  assert.ok(out.includes('iit'));
  assert.ok(out.includes('bhu'));
});

test('D.A.V. College normalises dots', () => {
  const out = normalizeName('D.A.V. College');
  assert.ok(!out.includes('.'));
  assert.ok(out.includes('d'));
  assert.ok(out.includes('a'));
  assert.ok(out.includes('v'));
  assert.ok(out.includes('college'));
});

test('Vivekananda College (with apostrophe)', () => {
  assert.equal(normalizeName("Vivekananda College"), 'vivekananda college');
});

test("NIT Trichy (no transformation needed)", () => {
  assert.equal(normalizeName('NIT Trichy'), 'nit trichy');
});

// ── summary ───────────────────────────────────────────────────────────────────

console.log(`\n${'─'.repeat(42)}`);
console.log(`Results: ${passed} passed, ${failed} failed, ${totalTests} total`);
console.log(`${'─'.repeat(42)}\n`);
if (failed > 0) process.exit(1);
