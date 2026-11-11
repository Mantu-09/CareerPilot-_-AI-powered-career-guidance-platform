#!/usr/bin/env node
import fs from 'fs';
/**
 * College Finder — Source Registry Seed (Phase 0 Task C)
 *
 * Seeds cf_sources with 25+ canonical authority sources.
 * Uses INSERT ... ON CONFLICT (source_name) DO UPDATE to be idempotent.
 * Requires assertAllowedDb() gate — will refuse to run against non-dev DBs.
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/seedSources.ts [--dry-run]
 *
 * License / robots fields are 'unknown' unless actually checked.
 * Never guess at license or robots status.
 */

process.env.CF_DB_BOOTSTRAP = 'true';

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


import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, selectRows } from '../../src/models/college-finder/db-helpers';

const DRY_RUN = process.argv.includes('--dry-run');

// ─── Source registry ──────────────────────────────────────────────────────────
// license / robots_allowed = 'unknown' unless actually checked.
// Do NOT guess. Set to known values only after manual verification.
// authority_role keys are stable — authority_name may change (e.g. VBSA Bill 2025
// would rename UGC/AICTE/NCTE; only authority_name changes, not role).
// ─────────────────────────────────────────────────────────────────────────────

interface SourceRow {
  source_name: string;
  authority_role: string;
  authority_name: string;
  base_url: string;
  source_url: string | null;
  document_type: string | null;
  license: string;
  robots_allowed: string;
  fetch_method: string;
  refresh_cadence: string | null;
  notes: string | null;
}

const SOURCES: SourceRow[] = [
  // ── 1. AISHE ────────────────────────────────────────────────────────────
  {
    source_name:    'AISHE — All India Survey on Higher Education',
    authority_role: 'survey',
    authority_name: 'Ministry of Education, Government of India',
    base_url:       'https://aishe.gov.in',
    source_url:     'https://aishe.gov.in/aishe/home',
    document_type:  'xlsx',
    license:        'GODL-India',
    robots_allowed: 'unknown',
    fetch_method:   'manual_upload',
    refresh_cadence:'annual',
    notes: 'Primary institution master list. Colleges keyed by AISHE code. Latest release typically 18 months after reference year.',
  },

  // ── 2. NIRF Rankings ────────────────────────────────────────────────────
  {
    source_name:    'NIRF Rankings — National Institutional Ranking Framework',
    authority_role: 'ranking',
    authority_name: 'Ministry of Education, Government of India',
    base_url:       'https://www.nirfindia.org',
    source_url:     'https://www.nirfindia.org/Rankings',
    document_type:  'csv',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'csv',
    refresh_cadence:'annual',
    notes: 'Provides overall and category ranks. DCS (Data Capturing System) gives placement and salary at institution level for 1–3 graduating batches. Data is self-declared by institutions.',
  },

  // ── 3. NIRF DCS (Data Capturing System) ─────────────────────────────────
  {
    source_name:    'NIRF DCS — Data Capturing System (Placement & Salary)',
    authority_role: 'ranking',
    authority_name: 'Ministry of Education, Government of India',
    base_url:       'https://www.nirfindia.org',
    source_url:     'https://www.nirfindia.org/DCS',
    document_type:  'html',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'html',
    refresh_cadence:'annual',
    notes: 'Self-declared. Gives UG/PG median salary and placement counts for graduating batches 1–3 years old. DOES NOT provide tuition fees. Count of fee-reimbursed students also included.',
  },

  // ── 4. JoSAA ────────────────────────────────────────────────────────────
  {
    source_name:    'JoSAA — Joint Seat Allocation Authority (OR-CR)',
    authority_role: 'joint_seat_allocation',
    authority_name: 'Joint Seat Allocation Authority (JoSAA)',
    base_url:       'https://josaa.admissions.nic.in',
    source_url:     'https://josaa.admissions.nic.in/applicant/SeatMatrix/OpenClose.aspx',
    document_type:  'official_table',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'official_table',
    refresh_cadence:'per_round',
    notes: 'Opening Rank / Closing Rank (OR-CR) for IITs, NITs, IIITs, GFTIs. Archived snapshot dropdowns (<select name="ctl00$ContentPlaceHolder1$ddlroundno">) show Rounds 1–6 in 2022, 2023, and 2025, and Rounds 1–5 in 2024 and 2026. Covers JEE Advanced (IITs) and JEE Main (NITs/IIITs/GFTIs).',
  },

  // ── 5. CSAB ─────────────────────────────────────────────────────────────
  {
    source_name:    'CSAB — Central Seat Allocation Board',
    authority_role: 'joint_seat_allocation',
    authority_name: 'Central Seat Allocation Board (CSAB)',
    base_url:       'https://csab.nic.in',
    source_url:     'https://csab.nic.in',
    document_type:  'official_table',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'official_table',
    refresh_cadence:'per_round',
    notes: 'Special rounds after JoSAA for NITs/IIITs/GFTIs. Closing ranks are derived from allotment lists, not published as a table.',
  },

  // ── 6. MCC ──────────────────────────────────────────────────────────────
  {
    source_name:    'MCC — Medical Counselling Committee (NEET-UG / NEET-PG)',
    authority_role: 'medical_counselling',
    authority_name: 'Medical Counselling Committee (MCC)',
    base_url:       'https://mcc.nic.in',
    source_url:     'https://mcc.nic.in/MCCWebSite/HomePage/Index.aspx',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'per_round',
    notes: 'Publishes allotment lists (candidate-level), NOT opening/closing rank tables. Closing ranks must be derived by sorting allotment data. MCC covers 15% All-India Quota for MBBS/BDS/MD/MS.',
  },

  // ── 7. AICTE — EoA Letters ──────────────────────────────────────────────
  {
    source_name:    'AICTE — Extension of Approval (EoA) Letters',
    authority_role: 'technical_approval',
    authority_name: 'All India Council for Technical Education (AICTE)',
    base_url:       'https://www.aicte-india.org',
    source_url:     'https://www.aicte-india.org/approval/approval-letters',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'annual',
    notes: 'Per-institution annual approval letters. Contains sanctioned intake per programme. Superseded by AICTE Bulk List for machine-readable data.',
  },

  // ── 8. AICTE — Bulk Approved Institution List ───────────────────────────
  {
    source_name:    'AICTE — Approved Institution Bulk List',
    authority_role: 'technical_approval',
    authority_name: 'All India Council for Technical Education (AICTE)',
    base_url:       'https://www.aicte-india.org',
    source_url:     'https://www.aicte-india.org/bureauofinstitutiondetail/institutions/approved-institutions',
    document_type:  'csv',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'csv',
    refresh_cadence:'annual',
    notes: 'Machine-readable CSV of all AICTE-approved institutions. Used by importAicte.ts. Linked to cf_colleges via AICTE ID and name matching.',
  },

  // ── 9. NAAC ──────────────────────────────────────────────────────────────
  {
    source_name:    'NAAC — National Assessment and Accreditation Council',
    authority_role: 'accreditation',
    authority_name: 'National Assessment and Accreditation Council (NAAC)',
    base_url:       'https://www.naac.gov.in',
    source_url:     'https://www.naac.gov.in/index.php/en/abet-accreditation',
    document_type:  'html',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'html',
    refresh_cadence:'per_cycle',
    notes: 'Grades institutions A++/A+/A/B++/B+/B/C/D. NAAC now also uses Binary (Accredited/Not-Accredited) + Maturity-Based Graded Levels (MBGL) alongside legacy letter grades. Scores valid for 5 years.',
  },

  // ── 10. NBA ──────────────────────────────────────────────────────────────
  {
    source_name:    'NBA — National Board of Accreditation',
    authority_role: 'accreditation',
    authority_name: 'National Board of Accreditation (NBA)',
    base_url:       'https://www.nbaind.org',
    source_url:     'https://www.nbaind.org/views/AccreditedProgrammes.aspx',
    document_type:  'html',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'html',
    refresh_cadence:'per_cycle',
    notes: 'Programme-level accreditation (not institution-level). Covers engineering, management, pharmacy, architecture programmes. Accreditation valid for 3 years.',
  },

  // ── 11. NMC College List ─────────────────────────────────────────────────
  {
    source_name:    'NMC — National Medical Commission Recognised Medical Colleges',
    authority_role: 'technical_approval',
    authority_name: 'National Medical Commission (NMC)',
    base_url:       'https://www.nmc.org.in',
    source_url:     'https://www.nmc.org.in/information-desk/for-students-to-study-in-india/list-of-college-teaching-mbbs/',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'annual',
    notes: 'Official list of NMC-recognised colleges with approved intake per year. Essential for NEET counselling. NMC replaced MCI in 2020.',
  },

  // ── 12. UGC Fake University List ─────────────────────────────────────────
  {
    source_name:    'UGC — Fake/Self-Styled Universities List',
    authority_role: 'fake_university_list',
    authority_name: 'University Grants Commission (UGC)',
    base_url:       'https://www.ugc.gov.in',
    source_url:     'https://www.ugc.gov.in/page/Fake-Universities.aspx',
    document_type:  'html',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'html',
    refresh_cadence:'as_needed',
    notes: 'List of institutions operating in violation of UGC Act. Used to flag and suppress colleges in CF search results. NOTE: UGC may be renamed under the Viksit Bharat Shiksha Adhishthan Bill 2025.',
  },

  // ── 13. UGC Fee Committee ────────────────────────────────────────────────
  {
    source_name:    'UGC — Fee Regulation Notifications',
    authority_role: 'fee_regulation',
    authority_name: 'University Grants Commission (UGC)',
    base_url:       'https://www.ugc.gov.in',
    source_url:     'https://www.ugc.gov.in/e-book/UGCregulation/',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'per_notification',
    notes: 'UGC regulations on fee fixation for centrally funded institutions. State fee committees handle private universities separately.',
  },

  // ── 14. State Fee Committees ──────────────────────────────────────────────
  {
    source_name:    'State Fee Regulatory Committees (Generic)',
    authority_role: 'fee_regulation',
    authority_name: 'Various State Governments',
    base_url:       null,
    source_url:     null,
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'annual',
    notes: 'Each state has its own fee committee (e.g. Maharashtra FERC, Karnataka FRA). URLs vary. Fees set per institution per year. Source must be specified per row in cf_fees.',
  },

  // ── 15. MHT-CET ──────────────────────────────────────────────────────────
  {
    source_name:    'MHT-CET — Maharashtra Common Entrance Test (CAP Allotments)',
    authority_role: 'counselling_state',
    authority_name: 'State Common Entrance Test Cell, Maharashtra',
    base_url:       'https://cetcell.mahacet.org',
    source_url:     'https://cetcell.mahacet.org',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'per_round',
    notes: 'Maharashtra state engineering admission. OR-CR for CAP rounds. Covers Government, Aided and Unaided private engineering colleges.',
  },

  // ── 16. KCET ─────────────────────────────────────────────────────────────
  {
    source_name:    'KCET — Karnataka Common Entrance Test (KEA Allotments)',
    authority_role: 'counselling_state',
    authority_name: 'Karnataka Examinations Authority (KEA)',
    base_url:       'https://kea.kar.nic.in',
    source_url:     'https://kea.kar.nic.in',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'per_round',
    notes: 'Karnataka state engineering and medical admission. Allotment order and cut-offs published per round.',
  },

  // ── 17. TNEA ─────────────────────────────────────────────────────────────
  {
    source_name:    'TNEA — Tamil Nadu Engineering Admissions',
    authority_role: 'counselling_state',
    authority_name: 'Anna University, Tamil Nadu',
    base_url:       'https://tneaonline.org',
    source_url:     'https://tneaonline.org',
    document_type:  'html',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'html',
    refresh_cadence:'annual',
    notes: 'Tamil Nadu merit-based (no separate CET). Cutoff marks per college/branch. Allotment published round-wise.',
  },

  // ── 18. WBJEE ────────────────────────────────────────────────────────────
  {
    source_name:    'WBJEE — West Bengal Joint Entrance Examination (WBJEEB)',
    authority_role: 'counselling_state',
    authority_name: 'West Bengal Joint Entrance Examinations Board (WBJEEB)',
    base_url:       'https://wbjeeb.nic.in',
    source_url:     'https://wbjeeb.nic.in',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'per_round',
    notes: 'State-level engineering admission for West Bengal. Opening/closing ranks published per round.',
  },

  // ── 19. UPTAC ────────────────────────────────────────────────────────────
  {
    source_name:    'UPTAC — Uttar Pradesh Technical Admission Counselling',
    authority_role: 'counselling_state',
    authority_name: 'Dr. APJ Abdul Kalam Technical University (AKTU)',
    base_url:       'https://uptac.admissions.nic.in',
    source_url:     'https://uptac.admissions.nic.in',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'per_round',
    notes: 'UP state engineering admission. Cutoffs published per round for all affiliated colleges.',
  },

  // ── 20. CLAT ─────────────────────────────────────────────────────────────
  {
    source_name:    'CLAT — Common Law Admission Test (Allotment)',
    authority_role: 'legal_admission',
    authority_name: 'Consortium of National Law Universities (Consortium of NLUs)',
    base_url:       'https://consortiumofnlus.ac.in',
    source_url:     'https://consortiumofnlus.ac.in',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'per_round',
    notes: 'Central admission to 24 NLUs for 5-year LLB. Allotment lists published per round. Closing ranks are derived.',
  },

  // ── 21. AILET ────────────────────────────────────────────────────────────
  {
    source_name:    'AILET — All India Law Entrance Test (NLU Delhi)',
    authority_role: 'legal_admission',
    authority_name: 'National Law University Delhi',
    base_url:       'https://nationallawuniversitydelhi.in',
    source_url:     'https://nationallawuniversitydelhi.in/admissions/ailet',
    document_type:  'pdf',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'pdf',
    refresh_cadence:'annual',
    notes: 'NLU Delhi has its own entrance separate from CLAT. Merit list and cutoffs published post-counselling.',
  },

  // ── 22. CUET ─────────────────────────────────────────────────────────────
  {
    source_name:    'CUET — Common University Entrance Test (NTA)',
    authority_role: 'central_admission',
    authority_name: 'National Testing Agency (NTA)',
    base_url:       'https://cuet.samarth.ac.in',
    source_url:     'https://cuet.samarth.ac.in',
    document_type:  'official_table',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'official_table',
    refresh_cadence:'annual',
    notes: 'Central Universities common entrance. Score accepted by 200+ universities. No single cutoff table — each university publishes its own merit list.',
  },

  // ── 23. DU CSAS ──────────────────────────────────────────────────────────
  {
    source_name:    'DU CSAS — Delhi University Common Seat Allocation System',
    authority_role: 'central_admission',
    authority_name: 'University of Delhi (DU)',
    base_url:       'https://ugadmission.uod.ac.in',
    source_url:     'https://ugadmission.uod.ac.in',
    document_type:  'official_table',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'official_table',
    refresh_cadence:'per_round',
    notes: 'DU UG admission via CUET scores. Cutoffs published per round per college per programme. Programme-wise allotment lists available.',
  },

  // ── 24. data.gov.in ───────────────────────────────────────────────────────
  {
    source_name:    'data.gov.in — Open Government Data Platform India',
    authority_role: 'open_data',
    authority_name: 'Ministry of Electronics and Information Technology (MeitY), Government of India',
    base_url:       'https://data.gov.in',
    source_url:     'https://data.gov.in/catalog/all-india-survey-higher-education',
    document_type:  'csv',
    license:        'GODL-India',
    robots_allowed: 'unknown',
    fetch_method:   'api',
    refresh_cadence:'annual',
    notes: 'Mirror/API for AISHE and other MoE datasets. Provides structured download and API access. GODL-India license confirmed on portal.',
  },

  // ── 25. UGC Recognised Universities List ─────────────────────────────────
  {
    source_name:    'UGC — Recognised Universities and Institutions List',
    authority_role: 'accreditation',
    authority_name: 'University Grants Commission (UGC)',
    base_url:       'https://www.ugc.gov.in',
    source_url:     'https://www.ugc.gov.in/page/Recognized-Universities.aspx',
    document_type:  'html',
    license:        'unknown',
    robots_allowed: 'unknown',
    fetch_method:   'html',
    refresh_cadence:'as_needed',
    notes: 'List of UGC-recognised universities. Used to verify institution legitimacy. NOTE: UGC may be superseded by Viksit Bharat Shiksha Adhishthan Bill 2025 (pending Parliament).',
  },
];

// ─── Main ──────────────────────────────────────────────────────────────────

async function main() {
  assertAllowedDb('seedSources', null);
  await sequelize.authenticate();
  console.log(`\n[seedSources] Connected. Seeding ${SOURCES.length} sources. DRY_RUN=${DRY_RUN}\n`);

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const src of SOURCES) {
    const existing = await selectRows<{ id: string }>(
      sequelize,
      `SELECT id FROM cf_sources WHERE source_name = :sourceName LIMIT 1`,
      { sourceName: src.source_name },
    );

    if (existing.length > 0) {
      if (!DRY_RUN) {
        await execStatement(
          sequelize,
          `UPDATE cf_sources SET
             authority_role   = :authorityRole,
             authority_name   = :authorityName,
             base_url         = :baseUrl,
             license          = :license,
             robots_allowed   = :robotsAllowed,
             fetch_method     = :fetchMethod,
             refresh_cadence  = :refreshCadence,
             notes            = :notes,
             source_url       = COALESCE(:sourceUrl, source_url),
             document_type    = COALESCE(:documentType, document_type),
             updated_at       = NOW()
           WHERE source_name = :sourceName`,
          {
            authorityRole:  src.authority_role,
            authorityName:  src.authority_name,
            baseUrl:        src.base_url,
            license:        src.license,
            robotsAllowed:  src.robots_allowed,
            fetchMethod:    src.fetch_method,
            refreshCadence: src.refresh_cadence,
            notes:          src.notes,
            sourceUrl:      src.source_url,
            documentType:   src.document_type,
            sourceName:     src.source_name,
          },
        );
        updated++;
        console.log(`  ↺  Updated: ${src.source_name}`);
      } else {
        skipped++;
        console.log(`  ○  Would update: ${src.source_name}`);
      }
    } else {
      if (!DRY_RUN) {
        await execStatement(
          sequelize,
          `INSERT INTO cf_sources
             (id, source_name, source_url, document_type, license, robots_allowed,
              fetch_method, authority_role, authority_name, base_url, refresh_cadence, notes,
              created_at, updated_at)
           VALUES
             (gen_random_uuid(), :sourceName, :sourceUrl, :documentType, :license,
              :robotsAllowed, :fetchMethod,
              :authorityRole, :authorityName, :baseUrl, :refreshCadence, :notes,
              NOW(), NOW())`,
          {
            sourceName:     src.source_name,
            sourceUrl:      src.source_url,
            documentType:   src.document_type,
            license:        src.license,
            robotsAllowed:  src.robots_allowed,
            fetchMethod:    src.fetch_method,
            authorityRole:  src.authority_role,
            authorityName:  src.authority_name,
            baseUrl:        src.base_url,
            refreshCadence: src.refresh_cadence,
            notes:          src.notes,
          },
        );
        inserted++;
        console.log(`  ✚  Inserted: ${src.source_name}`);
      } else {
        skipped++;
        console.log(`  ○  Would insert: ${src.source_name}`);
      }
    }
  }

  console.log(`\n[seedSources] Done. inserted=${inserted} updated=${updated} dry_run_skipped=${skipped}`);

  // Report 'unknown' license sources
  const unknownLicense = SOURCES.filter(s => s.license === 'unknown');
  if (unknownLicense.length > 0) {
    console.log(`\n⚠️  Sources with UNKNOWN license (${unknownLicense.length}):`);
    for (const s of unknownLicense) {
      console.log(`    - ${s.source_name}`);
    }
  }

  await sequelize.close();
  process.exit(0);
}

main().catch(err => {
  console.error('[seedSources] Fatal:', err);
  process.exit(1);
});
