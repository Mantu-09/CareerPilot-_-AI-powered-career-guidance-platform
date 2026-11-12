/**
 * Phase 7: Accreditation and Scam Shield Test Suite
 *
 * Covers:
 *   1. NAAC Institutional Accreditations (Legacy grades, MBGL Levels 1-5, Binary, Validity expiration)
 *   2. NBA Programme-Level Accreditations & Washington Accord (Tier-I vs Tier-II)
 *   3. Statutory Council Approvals (NMC, PCI, COA, INC) & 'Not checked' vs 'No' safety
 *   4. Scam Shield: UGC Fake Universities (32 as of Feb 2026) & AICTE Unapproved Institutions
 *   5. Conservative Matching vs Near-Miss Caution (No false accusations)
 *   6. Corrections Submission & 48-hour Response SLA Tracking
 *   7. Advisor Tool check_recognition integration
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  verifyCollegeRecognition,
  submitCorrectionRequest,
  listCorrectionRequests,
  resolveCorrectionRequest,
  calculateTokenSimilarity,
  normalizeInstitutionName,
} from '../../services/college-finder/cfRecognitionService';
import { executeAdvisorToolCall } from '../../services/college-finder/chatTools';
import { buildSafeDegradedResponse } from '../../services/college-finder/cfChat.service';
import { selectRows } from '../../models/college-finder/db-helpers';
import sequelize from '../../config/database';

describe('Phase 7: Accreditation and Scam Shield', () => {

  // ── 1. NAAC Institutional Accreditations ────────────────────────────────────

  it('1.1 NAAC Legacy Grade & CGPA is accurately retrieved for accredited colleges', async () => {
    // IIT Bombay holds NAAC A++ (CGPA 3.86)
    const result = await verifyCollegeRecognition({ name: 'Indian Institute of Technology, Bombay' });
    assert.ok(result.college, 'IIT Bombay must be resolved from DB');
    assert.equal(result.statusGrid.naac.status, 'Yes');
    assert.equal(result.statusGrid.naac.meta?.framework, 'naac_legacy');
    assert.equal(result.statusGrid.naac.meta?.grade, 'A++');
    assert.equal(Number(result.statusGrid.naac.meta?.cgpa), 3.86);
    assert.equal(result.statusGrid.naac.meta?.isExpired, false);
    assert.match(result.statusGrid.naac.detail, /Grade: A\+\+/);
  });

  it('1.2 NAAC Maturity-Based Graded Level (MBGL 1-5) is accurately retrieved without conversion to legacy grades', async () => {
    // IIT Delhi holds NAAC MBGL Level 5
    const result = await verifyCollegeRecognition({ name: 'Indian Institute of Technology, Delhi' });
    assert.ok(result.college, 'IIT Delhi must be resolved from DB');
    assert.equal(result.statusGrid.naac.status, 'Yes');
    assert.equal(result.statusGrid.naac.meta?.framework, 'naac_mbgl');
    assert.equal(result.statusGrid.naac.meta?.mbglLevel, 5);
    // Invariant: Never convert between legacy grades and MBGL levels
    assert.equal(result.statusGrid.naac.meta?.grade, null);
    assert.equal(result.statusGrid.naac.meta?.cgpa, null);
    assert.match(result.statusGrid.naac.detail, /Maturity-Based Graded Level 5/);
  });

  it('1.3 NAAC Binary framework displays Accredited status without synthetic grades', async () => {
    // NIT Delhi holds NAAC Binary
    const result = await verifyCollegeRecognition({ name: 'National Institute of Technology Delhi' });
    assert.ok(result.college, 'NIT Delhi must be resolved from DB');
    assert.equal(result.statusGrid.naac.status, 'Yes');
    assert.equal(result.statusGrid.naac.meta?.framework, 'naac_binary');
    assert.equal(result.statusGrid.naac.meta?.grade, null);
    assert.equal(result.statusGrid.naac.meta?.mbglLevel, null);
    assert.match(result.statusGrid.naac.detail, /Binary Framework: Accredited/);
  });

  it('1.4 NAAC past validity is dynamically marked as "Validity expired" when valid_to has passed', async () => {
    // NIT Rourkela accreditation validity expired on 2023-04-30
    const result = await verifyCollegeRecognition({ name: 'National Institute of Technology, Rourkela' });
    assert.ok(result.college, 'NIT Rourkela must be resolved');
    assert.equal(result.statusGrid.naac.status, 'Validity expired');
    assert.equal(result.statusGrid.naac.meta?.isExpired, true);
    assert.match(result.statusGrid.naac.detail, /Validity expired on 2023-04-30/);
    assert.match(result.verdict.summary, /validity expired/i);
  });

  // ── 2. NBA Programme Accreditations & Washington Accord ─────────────────────

  it('2.1 NBA Tier-I programme accreditation correctly highlights Washington Accord international equivalence', async () => {
    // NIT Kurukshetra has NBA Tier-I accredited programmes
    const result = await verifyCollegeRecognition({ name: 'National Institute of Technology, Kurukshetra' });
    assert.ok(result.college, 'NIT Kurukshetra must be resolved');
    assert.equal(result.statusGrid.nba.status, 'Yes');
    assert.equal(result.statusGrid.nba.meta?.washingtonAccordEligible, true);
    assert.ok(result.statusGrid.nba.meta?.tier1Count > 0);
    assert.match(result.statusGrid.nba.detail, /Washington Accord/);
    assert.match(result.statusGrid.nba.detail, /substantial equivalence abroad/);
  });

  it('2.2 NBA Tier-II programme accreditation notes domestic validity and Washington Accord non-applicability', async () => {
    // Pillai College of Engineering has NBA Tier-II accredited programmes
    const result = await verifyCollegeRecognition({ name: 'Mahatma Education Societys Pillai College of Engineering' });
    assert.ok(result.college, 'Pillai College must be resolved');
    assert.equal(result.statusGrid.nba.status, 'Yes');
    assert.equal(result.statusGrid.nba.meta?.tier1Count, 0);
    assert.ok(result.statusGrid.nba.meta?.tier2Count > 0);
    assert.equal(result.statusGrid.nba.meta?.washingtonAccordEligible, false);
    assert.match(result.statusGrid.nba.detail, /domestic Indian standards/);
    assert.match(result.statusGrid.nba.detail, /Washington Accord international equivalence does not apply/);
  });

  // ── 3. Statutory Councils & "Not checked" Safety Invariant ──────────────────

  it('3.1 Statutory council approval (NMC / PCI / COA / INC) is accurately linked', async () => {
    // Government Medical College Ambedkar Nagar has NMC approval
    const result = await verifyCollegeRecognition({ name: 'GOVERNMENT MEDICAL COLLEGE, AMBEDKAR NAGAR' });
    assert.ok(result.college, 'GMC Ambedkar Nagar must be resolved');
    assert.equal(result.statusGrid.statutory.status, 'Yes');
    assert.match(result.statusGrid.statutory.detail, /NMC \(Approved\)/);
  });

  it('3.2 Invariant: Absence from an unindexed council is displayed as "Not checked", NEVER "No" or "Not approved"', async () => {
    // Check college that has no statutory council records in DB
    const result = await verifyCollegeRecognition({ name: 'Indian Institute of Technology, Bombay' });
    assert.equal(result.statusGrid.statutory.status, 'Not checked');
    assert.doesNotMatch(result.statusGrid.statutory.status, /^No$/);
    assert.match(result.statusGrid.statutory.detail, /not checked/i);
  });

  // ── 4. Scam Shield: Conservative Matching vs False Accusations ───────────────

  it('4.1 Exact match on UGC Fake Universities list flags with safe, non-accusatory phrasing', async () => {
    // Query exact fake university name: "Commercial University Ltd."
    const result = await verifyCollegeRecognition({ name: 'Commercial University Ltd.' });
    assert.equal(result.verdict.hasAlertFlag, true);
    assert.equal(result.statusGrid.recognitionLists.status, 'Appears on alert list');
    // Phrasing must strictly follow legal rule: "appears on the list of X dated Y", never an accusation
    assert.match(
      result.statusGrid.recognitionLists.detail,
      /Appears on the UGC list of Fake Universities dated February 2026/
    );
    assert.match(result.verdict.actionableAdvice, /Confirm on the official website before taking admission or paying fees/);
  });

  it('4.2 Exact match on AICTE Unapproved Institutions list flags with dated source', async () => {
    const result = await verifyCollegeRecognition({ name: 'National Institute of Technical Studies' });
    assert.equal(result.verdict.hasAlertFlag, true);
    assert.equal(result.statusGrid.recognitionLists.status, 'Appears on alert list');
    assert.match(
      result.statusGrid.recognitionLists.detail,
      /Appears on the AICTE list of Unapproved Institutions/
    );
  });

  it('4.3 Near-miss institution name produces "Similar name, verify" caution and NEVER a fake flag', async () => {
    // "Indian Institute of Science" or a similar phrased unmapped college has high token overlap with
    // "Indian Institute of Science and Engineering" (Entry on fake list).
    // Near-miss guard MUST output "similar name, verify" caution and NOT flag the entity as fake.
    const result = await verifyCollegeRecognition({
      name: 'Indian Institute of Science and Engineering Technology',
    });

    assert.equal(result.verdict.hasAlertFlag, false, 'Must NOT set fake alert flag on near-miss');
    assert.equal(result.verdict.isNearMissCaution, true, 'Must set near-miss caution');
    assert.equal(result.statusGrid.recognitionLists.status, 'Similar name, verify');
    assert.match(result.statusGrid.recognitionLists.detail, /Similar name to an entry on the UGC alert list/);
    assert.match(result.statusGrid.recognitionLists.detail, /Note: This does NOT mark this college as fake/);
    assert.match(result.verdict.actionableAdvice, /Confirm on the official website before taking admission or paying fees/);
  });

  it('4.4 Legitimate registered college (e.g. IIT Bombay) returns Clean scam shield status', async () => {
    const result = await verifyCollegeRecognition({ name: 'Indian Institute of Technology, Bombay' });
    assert.equal(result.verdict.hasAlertFlag, false);
    assert.equal(result.verdict.isNearMissCaution, false);
    assert.equal(result.statusGrid.recognitionLists.status, 'Clean');
    assert.match(result.statusGrid.recognitionLists.detail, /No match found on the UGC Fake Universities List/);
  });

  // ── 5. Plain-Language Verdict & Official Links ──────────────────────────────

  it('5.1 Plain-language verdict always ends with the mandatory official portal disclaimer', async () => {
    const result = await verifyCollegeRecognition({ name: 'National Institute of Technology, Kurukshetra' });
    assert.match(
      result.verdict.actionableAdvice,
      /Confirm on the official website before taking admission or paying fees/
    );
    assert.ok(result.officialLinks.length >= 4, 'Must provide cross-check links to primary portals');
    assert.ok(result.officialLinks.some(l => l.url.includes('ugc.gov.in')));
    assert.ok(result.officialLinks.some(l => l.url.includes('aicte-india.org')));
    assert.ok(result.officialLinks.some(l => l.url.includes('naac.gov.in')));
  });

  // ── 6. Corrections Submission & 48-Hour Response SLA ─────────────────────────

  it('6.1 Submitting a correction request records the request with an exact 48-hour response SLA', async () => {
    const submission = await submitCorrectionRequest({
      reporterName: 'Ananya Sharma',
      reporterEmail: 'ananya@example.com',
      reporterRole: 'student',
      entityType: 'naac_accreditation',
      subject: 'Updated NAAC Certificate for 2026',
      description: 'College received Cycle 3 A++ grade on Jan 10 2026, certificate attached.',
      evidenceUrl: 'https://example.com/naac-cert.pdf',
    });

    assert.ok(submission.id, 'Must return generated tracking UUID');
    assert.equal(submission.status, 'pending');
    assert.ok(submission.slaDueAt, 'Must set SLA due timestamp');

    // Verify SLA calculation: slaDueAt must be ~48 hours from createdAt
    const created = new Date(submission.createdAt).getTime();
    const due = new Date(submission.slaDueAt).getTime();
    const diffHours = (due - created) / (1000 * 60 * 60);
    assert.ok(Math.abs(diffHours - 48) < 0.1, `SLA must be 48 hours, got ${diffHours}`);
  });

  it('6.2 Admin corrections queue lists pending requests and allows resolution', async () => {
    const list = await listCorrectionRequests('pending');
    assert.ok(Array.isArray(list));
    assert.ok(list.length > 0);

    const target = list[0];
    const resolved = await resolveCorrectionRequest(target.id, {
      status: 'resolved',
      adminNotes: 'Verified against NAAC Executive Committee gazette; updated registry.',
    });
    assert.equal(resolved.success, true);
    assert.equal(resolved.status, 'resolved');

    // Verify DB update
    const check = await selectRows<any>(
      sequelize,
      `SELECT status, admin_notes, resolved_at FROM cf_correction_requests WHERE id = :id`,
      { id: target.id }
    );
    assert.equal(check[0].status, 'resolved');
    assert.ok(check[0].resolved_at);
  });

  // ── 7. Advisor Chat Tool check_recognition ──────────────────────────────────

  it('7.1 Advisor tool check_recognition executes and returns grounded factual response', async () => {
    const toolResult = await executeAdvisorToolCall(
      'check_recognition',
      { name: 'Indian Institute of Technology, Bombay' },
      { userId: '00000000-0000-0000-0000-000000000001' }
    );

    assert.equal(toolResult.toolName, 'check_recognition');
    assert.ok(toolResult.data.verdict);
    assert.equal(toolResult.data.verdict.isRecognized, true);
    assert.equal(toolResult.data.statusGrid.naac.status, 'Yes');
    assert.ok(toolResult.groundedFacts.names.includes('Indian Institute of Technology, Bombay'));
    assert.ok(toolResult.groundedFacts.numbers.includes(3.86)); // CGPA
  });

  it('7.2 Degraded fallback response safely includes recognition advice and official links', () => {
    const fakeToolResult = {
      toolName: 'check_recognition',
      data: {
        collegeName: 'Test University',
        verdict: {
          headline: 'Verified Higher Education Institution',
          summary: 'Test University is registered in AISHE and holds active NAAC accreditation.',
          actionableAdvice: 'Confirm on the official website before taking admission or paying fees.',
        },
      },
      groundedFacts: { names: ['Test University'], numbers: [] },
    };

    const degraded = buildSafeDegradedResponse([fakeToolResult]);
    assert.match(degraded.text, /Recognition Check: Verified Higher Education Institution/);
    assert.match(degraded.text, /Confirm on the official website/);
    assert.ok(degraded.followUps.includes('View official portal links'));
  });

});
