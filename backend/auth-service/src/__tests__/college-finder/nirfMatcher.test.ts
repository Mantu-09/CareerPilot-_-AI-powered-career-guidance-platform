/**
 * College Finder — Shared Institution Matcher Unit & Integration Tests
 *
 * Tests all failure patterns and guard rails:
 *   - Normalization & Acronym expansions (IISc, Anna University, CMC Vellore, S.R.M., KIIT, Bilary typo, hyphenated New Delhi)
 *   - Negative fixtures that MUST NOT auto-link (Twin colleges in different districts without city, Generic government colleges)
 *
 * All test writes are strictly isolated to C-FAKE-NIRF-* fixtures and deleted after tests.
 * Never touches real college rows.
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { sequelize } from '../../config/database';
import { assertAllowedDb, execStatement } from '../../models/college-finder/db-helpers';
import { matchInstitution } from '../../models/college-finder/institutionNameMatcher';
import { matchNirfInstitution } from '../../models/college-finder/nirfMatcher';
import { normalizeName } from '../../models/college-finder/normalizeName';
import { normalizeInstitutionName } from '../../models/college-finder/institutionNameMatcher';

const FAKE_COLLEGES = [
  // 1. Unique Xavier fixture
  {
    aisheCode: 'C-FAKE-NIRF-01',
    slug: 'fake-test-xavier-college',
    name: "Test Xavier's Specialized College",
    nameNormalized: normalizeName("Test Xavier's Specialized College"),
    state: 'west bengal',
    district: 'kolkata',
    city: 'kolkata',
    institutionCategory: 'college',
  },
  // 2. Separate state fixture
  {
    aisheCode: 'C-FAKE-NIRF-02',
    slug: 'fake-test-maharashtra-institute',
    name: 'Test Unique Coastal Institute of Mumbai',
    nameNormalized: normalizeName('Test Unique Coastal Institute of Mumbai'),
    state: 'maharashtra',
    district: 'mumbai',
    city: 'mumbai',
    institutionCategory: 'college',
  },
  // 3 & 4: Twin colleges in different districts of same state
  {
    aisheCode: 'C-FAKE-NIRF-03',
    slug: 'fake-test-twin-pune',
    name: 'Test State Engineering Academy',
    nameNormalized: normalizeName('Test State Engineering Academy'),
    state: 'maharashtra',
    district: 'pune',
    city: 'pune',
    institutionCategory: 'standalone',
  },
  {
    aisheCode: 'C-FAKE-NIRF-04',
    slug: 'fake-test-twin-nagpur',
    name: 'Test State Engineering Academy',
    nameNormalized: normalizeName('Test State Engineering Academy'),
    state: 'maharashtra',
    district: 'nagpur',
    city: 'nagpur',
    institutionCategory: 'standalone',
  },
  // 5 & 6: Institutions with abbreviations
  {
    aisheCode: 'C-FAKE-NIRF-05',
    slug: 'fake-test-iit-capital',
    name: 'Indian Institute of Technology Capital Region',
    nameNormalized: normalizeName('Indian Institute of Technology Capital Region'),
    state: 'delhi',
    district: 'south delhi',
    city: 'new delhi',
    institutionCategory: 'university',
  },
  {
    aisheCode: 'C-FAKE-NIRF-06',
    slug: 'fake-test-nit-delta',
    name: 'National Institute of Technology Delta Campus',
    nameNormalized: normalizeName('National Institute of Technology Delta Campus'),
    state: 'tamil nadu',
    district: 'tiruchirappalli',
    city: 'tiruchirappalli',
    institutionCategory: 'university',
  },
  // 7 & 8: Competing candidates for category preference test
  {
    aisheCode: 'C-FAKE-NIRF-07',
    slug: 'fake-test-apex-university',
    name: 'Test Apex Institute of Modern Technology',
    nameNormalized: normalizeName('Test Apex Institute of Modern Technology'),
    state: 'rajasthan',
    district: 'jaipur',
    city: 'jaipur',
    institutionCategory: 'university',
  },
  {
    aisheCode: 'C-FAKE-NIRF-08',
    slug: 'fake-test-apex-college',
    name: 'Test Apex Institute of Modern Technology College',
    nameNormalized: normalizeName('Test Apex Institute of Modern Technology College'),
    state: 'rajasthan',
    district: 'jaipur',
    city: 'jaipur',
    institutionCategory: 'college',
  },
  // ── Failure pattern test fixtures ──────────────────────────────────────────
  // 11. CMC Vellore with trailing city in AISHE name
  {
    aisheCode: 'C-FAKE-NIRF-11',
    slug: 'fake-test-cmc-vellore',
    name: 'Christian Medical College, Vellore',
    nameNormalized: normalizeName('Christian Medical College, Vellore'),
    state: 'tamil nadu',
    district: 'vellore',
    city: 'vellore',
    institutionCategory: 'college',
  },
  // 12. SRM Institute (spaced dots S.R.M. vs SRM)
  {
    aisheCode: 'C-FAKE-NIRF-12',
    slug: 'fake-test-srm-institute',
    name: 'SRM Institute of Science and Technology',
    nameNormalized: normalizeName('SRM Institute of Science and Technology'),
    state: 'tamil nadu',
    district: 'chengalpattu',
    city: 'kattankulathur',
    institutionCategory: 'university',
  },
  // 13. KIIT with district suffix in AISHE name
  {
    aisheCode: 'C-FAKE-NIRF-13',
    slug: 'fake-test-kiit-khordha',
    name: 'Kalinga Institute of Industrial Technology, Khordha',
    nameNormalized: normalizeName('Kalinga Institute of Industrial Technology, Khordha'),
    state: 'odisha',
    district: 'khordha',
    city: 'bhubaneswar',
    institutionCategory: 'university',
  },
  // 14. Bilary typo in AISHE name
  {
    aisheCode: 'C-FAKE-NIRF-14',
    slug: 'fake-test-bilary-sciences',
    name: 'Institute of Liver and Bilary Sciences',
    nameNormalized: normalizeName('Institute of Liver and Bilary Sciences'),
    state: 'delhi',
    district: 'south delhi',
    city: 'new delhi',
    institutionCategory: 'university',
  },
  // 15. Jamia Millia Islamia in AISHE (hyphenated location suffix in query)
  {
    aisheCode: 'C-FAKE-NIRF-15',
    slug: 'fake-test-jamia-millia',
    name: 'Jamia Millia Islamia',
    nameNormalized: normalizeName('Jamia Millia Islamia'),
    state: 'delhi',
    district: 'south delhi',
    city: 'new delhi',
    institutionCategory: 'university',
  },
  // 16. Generic Government College fixtures in same state (must NOT auto-link)
  {
    aisheCode: 'C-FAKE-NIRF-16',
    slug: 'fake-test-govt-college-jaipur',
    name: 'Government College, Jaipur',
    nameNormalized: normalizeName('Government College, Jaipur'),
    state: 'rajasthan',
    district: 'jaipur',
    city: 'jaipur',
    institutionCategory: 'college',
  },
  {
    aisheCode: 'C-FAKE-NIRF-17',
    slug: 'fake-test-govt-college-ajmer',
    name: 'Government College, Ajmer',
    nameNormalized: normalizeName('Government College, Ajmer'),
    state: 'rajasthan',
    district: 'ajmer',
    city: 'ajmer',
    institutionCategory: 'college',
  },
];

async function cleanupFixtures() {
  await execStatement(
    sequelize,
    "DELETE FROM cf_match_candidates WHERE incoming_name LIKE 'Test %' OR incoming_name LIKE '%Fake%' OR incoming_source = 'FAKE_TEST'",
  );
  await execStatement(
    sequelize,
    "DELETE FROM cf_colleges WHERE aishe_code LIKE 'C-FAKE-NIRF-%'",
  );
}

describe('Institution Matcher Integration Tests', () => {
  before(async () => {
    await assertAllowedDb('nirfMatcher.test', sequelize);
    await cleanupFixtures();

    // Insert fake fixtures
    for (const f of FAKE_COLLEGES) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_colleges (
          id, aishe_code, slug, name, name_normalized, state, district, city,
          institution_category, status, created_at, updated_at
        ) VALUES (
          gen_random_uuid(), :aisheCode, :slug, :name, :nameNormalized, :state, :district, :city,
          :institutionCategory, 'active', NOW(), NOW()
        )`,
        f,
      );
    }
  });

  after(async () => {
    await cleanupFixtures();
    await sequelize.close();
  });

  it("1. 'St. Xavier's College' vs 'St Xaviers College' normalization equivalence", async () => {
    const res = await matchNirfInstitution(sequelize, {
      name: 'Test Xaviers Specialized College',
      state: 'West Bengal',
      city: 'Kolkata',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'C-FAKE-NIRF-01');
    assert.equal(res.score, 1.0);
  });

  it('2. Same name in two different states never links across states', async () => {
    const res = await matchNirfInstitution(sequelize, {
      name: 'Test Unique Coastal Institute of Mumbai',
      state: 'Goa',
    });

    assert.equal(res.status, 'unmatched');
    assert.equal(res.candidates.length, 0);
  });

  it('3. Two same-name colleges in different districts with city given links to the right one', async () => {
    const res = await matchNirfInstitution(sequelize, {
      name: 'Test State Engineering Academy',
      state: 'Maharashtra',
      city: 'Nagpur',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'C-FAKE-NIRF-04');
    assert.equal(res.college?.district, 'nagpur');
  });

  it('4. Two same-name colleges in different districts without city goes to candidates (not auto-link)', async () => {
    const res = await matchNirfInstitution(sequelize, {
      name: 'Test State Engineering Academy',
      state: 'Maharashtra',
    });

    assert.equal(res.status, 'candidate');
    assert.match(res.reason || '', /Twin institution ambiguity/);
  });

  it('5. Abbreviation variants (IIT / NIT) auto-link via expansion', async () => {
    const resIit = await matchNirfInstitution(sequelize, {
      name: 'IIT Capital Region',
      state: 'Delhi',
      city: 'New Delhi',
      category: 'engineering',
    });

    assert.equal(resIit.status, 'linked');
    assert.equal(resIit.college?.aisheCode, 'C-FAKE-NIRF-05');

    const resNit = await matchNirfInstitution(sequelize, {
      name: 'NIT Delta Campus',
      state: 'Tamil Nadu',
      city: 'Tiruchirappalli',
      category: 'engineering',
    });

    assert.equal(resNit.status, 'linked');
    assert.equal(resNit.college?.aisheCode, 'C-FAKE-NIRF-06');
  });

  it('6. Tie handling: two close candidates without clear margin go to candidates', async () => {
    const res = await matchNirfInstitution(sequelize, {
      name: 'Test Apex Institute of Modern',
      state: 'Rajasthan',
    });

    assert.equal(res.status, 'candidate');
  });

  it('7. University-category preference case boosts university in engineering ranking', async () => {
    const res = await matchNirfInstitution(sequelize, {
      name: 'Test Apex Institute of Modern Technology',
      state: 'Rajasthan',
      category: 'engineering',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'C-FAKE-NIRF-07');
    assert.equal(res.college?.institutionCategory, 'university');
  });

  it('8. Below 0.60 similarity returns unmatched', async () => {
    const res = await matchNirfInstitution(sequelize, {
      name: 'Completely Nonexistent Alien College of Science',
      state: 'Delhi',
    });

    assert.equal(res.status, 'unmatched');
  });

  // ── New Failure Pattern Positive Fixtures ─────────────────────────────────

  it('9. IISc Bangalore: auto-links despite trailing Bangalore in candidate name', async () => {
    const res = await matchInstitution(sequelize, {
      name: 'Indian Institute of Science',
      state: 'Karnataka',
      city: 'Bangalore',
      category: 'university',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'U-0220');
    assert.ok(res.score >= 0.88);
  });

  it('10. Anna University: auto-links despite trailing Chennai in candidate name', async () => {
    const res = await matchInstitution(sequelize, {
      name: 'Anna University',
      state: 'Tamil Nadu',
      city: 'Chennai',
      category: 'university',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'U-0439');
    assert.ok(res.score >= 0.88);
  });

  it('11. CMC Vellore: auto-links despite trailing Vellore in candidate name', async () => {
    const res = await matchInstitution(sequelize, {
      name: 'Christian Medical College',
      state: 'Tamil Nadu',
      city: 'Vellore',
      category: 'medical',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'C-FAKE-NIRF-11');
    assert.ok(res.score >= 0.88);
  });

  it('12. S.R.M. Institute: auto-links S.R.M. with SRM Institute of Science and Technology', async () => {
    const res = await matchInstitution(sequelize, {
      name: 'S.R.M. Institute of Science and Technology',
      state: 'Tamil Nadu',
      city: 'Kattankulathur',
      category: 'university',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'C-FAKE-NIRF-12');
    assert.ok(res.score >= 0.88);
  });

  it('13. KIIT with district suffix: auto-links Kalinga Institute with trailing Khordha', async () => {
    const res = await matchInstitution(sequelize, {
      name: 'Kalinga Institute of Industrial Technology',
      state: 'Odisha',
      city: 'Bhubaneswar',
      category: 'university',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'C-FAKE-NIRF-13');
    assert.ok(res.score >= 0.88);
  });

  it('14. Bilary typo: auto-links Biliary Sciences with Bilary typo in candidate', async () => {
    const res = await matchInstitution(sequelize, {
      name: 'Institute of Liver and Biliary Sciences',
      state: 'Delhi',
      city: 'New Delhi',
      category: 'medical',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'C-FAKE-NIRF-14');
    assert.ok(res.score >= 0.88);
  });

  it('15. Hyphenated New Delhi: auto-links Jamia Millia Islamia-New Delhi with Jamia Millia Islamia', async () => {
    const res = await matchInstitution(sequelize, {
      name: 'Jamia Millia Islamia-New Delhi',
      state: 'Delhi',
      city: 'New Delhi',
      category: 'university',
    });

    assert.equal(res.status, 'linked');
    assert.equal(res.college?.aisheCode, 'C-FAKE-NIRF-15');
    assert.ok(res.score >= 0.88);
  });

  // ── New Failure Pattern Negative Fixtures ─────────────────────────────────

  it('16. Generic Government College: query without district must NEVER auto-link', async () => {
    const res = await matchInstitution(sequelize, {
      name: 'Government College',
      state: 'Rajasthan',
      // No city/district provided
    });

    // Must be candidate or unmatched, NEVER linked
    assert.notEqual(res.status, 'linked');
  });
});
