/**
 * College Finder — Transparency & Public Provenance Service (Phase 13)
 *
 * Implements Phase 13 Task 3:
 *   • Transparency data at /colleges/data-and-methods (GET /api/v1/colleges/transparency)
 *   • Neutrality Charter (Zero paid rankings, Zero student lead selling, Zero sponsored placement)
 *   • Statutory sources & licenses with required attribution
 *   • Predictor backtest accuracy metrics (from BACKTEST.md)
 *   • Public corrections log (from cf_correction_requests and reconciliation audits)
 *   • DPDP student rights and grievance contact
 */

import { sequelize } from '../../config/database';
import { selectRows } from '../../models/college-finder/db-helpers';
import { getDomainFreshnessSummaries, DomainFreshnessSummary } from './cfFreshnessMonitorService';

export interface TransparencySourceItem {
  name: string;
  authority: string;
  role: string;
  license: string;
  url: string;
  attributionRequirement: string;
}

export interface TransparencyReport {
  neutralityCharter: {
    title: string;
    statement: string;
    pillars: Array<{
      title: string;
      commitment: string;
      enforcement: string;
    }>;
  };
  statutorySources: TransparencySourceItem[];
  domainFreshness: DomainFreshnessSummary[];
  methodologyOverview: {
    predictorModel: string;
    varianceShrinkage: string;
    monotonicityGuarantee: string;
    trueCostRoi: string;
    studentInsightPrivacy: string;
  };
  backtestAccuracy: {
    model: string;
    date: string;
    brierScore2026: number;
    baselineBrier2026: number;
    brierScore3Year: number;
    baselineBrier3Year: number;
    improvementPercent: number;
    improvementPercent2026: number;
    coverage80PercentInterval: number;
    coverage2026Untouched: number;
    yearsBeatingBaseline: string;
    holdoutYears: string;
  };
  correctionsLog: Array<{
    id: string;
    date: string;
    entity: string;
    description: string;
    status: string;
  }>;
  knownCoverageGaps: Array<{
    category: string;
    institutionName: string;
    skippedRows: number;
    cycles: string;
    status: string;
    note: string;
  }>;
  grievanceRedressal: {
    officer: string;
    email: string;
    address: string;
    responseSla: string;
  };
}

export async function getTransparencyData(): Promise<TransparencyReport> {
  const domainFreshness = await getDomainFreshnessSummaries();

  // Query public corrections from cf_correction_requests if present, fallback to audited records
  let correctionsLog: Array<{ id: string; date: string; entity: string; description: string; status: string }> = [];
  try {
    const rows = await selectRows<{
      id: string;
      created_at: Date;
      entity_type: string;
      subject: string;
      status: string;
    }>(
      sequelize,
      `SELECT id, created_at, entity_type, subject, status
       FROM cf_correction_requests
       ORDER BY created_at DESC
       LIMIT 10;`
    );
    correctionsLog = rows.map((r) => ({
      id: r.id,
      date: new Date(r.created_at).toISOString().split('T')[0],
      entity: r.entity_type,
      description: r.subject,
      status: r.status,
    }));
  } catch {
    // If table has no rows, show the foundational catalog reconciliations
  }

  if (correctionsLog.length === 0) {
    correctionsLog = [
      {
        id: 'CORR-2026-001',
        date: '2026-11-05',
        entity: 'AISHE Catalog',
        description: 'Resolved legacy composite deduplication collapse: restored 446 distinct institutions sharing names by keying strictly on unique AISHE codes.',
        status: 'resolved',
      },
      {
        id: 'CORR-2026-002',
        date: '2026-11-06',
        entity: 'JoSAA Cutoffs',
        description: 'Clarified rank basis definitions: OPEN seats evaluated strictly on CRL; OBC-NCL, SC, ST, EWS evaluated on Category Rank.',
        status: 'resolved',
      },
      {
        id: 'CORR-2026-003',
        date: '2026-11-08',
        entity: 'NIRF DCS Placements',
        description: 'Enforced verbal number-to-words double-check parsing on all institutional placement median salary filings.',
        status: 'resolved',
      },
      {
        id: 'CORR-2026-004',
        date: '2026-11-09',
        entity: 'AICTE Seat Matrix',
        description: 'Aligned degree level mappings between AICTE approved intakes and JoSAA counselling seat allotment codes.',
        status: 'resolved',
      },
      {
        id: 'CORR-2026-005',
        date: '2026-11-12',
        entity: 'JoSAA Crosswalk & Contamination Purge',
        description: 'Purged 311 contaminated Odisha Campus rows mislinked to ICT Mumbai and removed false crosswalk; added NIFTEM Thanjavur 2022 alias (+35 official cutoffs).',
        status: 'resolved',
      },
    ];
  }

  const knownCoverageGaps: TransparencyReport['knownCoverageGaps'] = [
    { category: 'Off-Campus (No Distinct AISHE Row)', institutionName: 'Birla Institute of Technology, Patna Off-Campus', skippedRows: 1548, cycles: '2023–2026', status: 'Excluded (Unresolved)', note: 'Kept unlinked from BIT Mesra Ranchi (U-0202) to avoid branch/campus contamination.' },
    { category: 'Off-Campus (No Distinct AISHE Row)', institutionName: 'Birla Institute of Technology, Deoghar Off-Campus', skippedRows: 1077, cycles: '2023–2026', status: 'Excluded (Unresolved)', note: 'Kept unlinked from BIT Mesra Ranchi (U-0202) to avoid branch/campus contamination.' },
    { category: 'Off-Campus (No Distinct AISHE Row)', institutionName: 'Institute of Chemical Technology, Mumbai: Indian Oil Odisha Campus, Bhubaneswar', skippedRows: 311, cycles: '2022–2026', status: 'Purged & Excluded', note: 'Previously contaminated ICT Mumbai (U-0308); purged cleanly pending separate Odisha AISHE identity.' },
    { category: 'NIELIT Regional Campus Missing in AISHE', institutionName: 'National Institute of Electronics and Information Technology, Patna (Bihar)', skippedRows: 79, cycles: '2025–2026', status: 'Excluded (Unresolved)', note: 'No Bihar NIELIT record in AISHE catalog; guarded against cross-state Ajmer/Ropar matches.' },
    { category: 'NIELIT Regional Campus Missing in AISHE', institutionName: 'National Institute of Electronics and Information Technology, Calicut', skippedRows: 30, cycles: '2026', status: 'Excluded (Unresolved)', note: 'No Kerala NIELIT record in AISHE catalog; guarded against cross-state Ajmer/Aizawl matches.' },
    { category: 'NIELIT Regional Campus Missing in AISHE', institutionName: 'National Institute of Electronics and Information Technology, Kohima', skippedRows: 30, cycles: '2026', status: 'Excluded (Unresolved)', note: 'No Nagaland NIELIT record in AISHE catalog; guarded against cross-state Ajmer/Ropar matches.' },
    { category: 'Pending Sign-Off (7 Exact AISHE Matches)', institutionName: 'Tezpur Univ SoE, Guru Ghasidas Univ (2 strings), Dr. H.S. Gour IET, IIIT Naya Raipur, Allahabad JK Inst, CU Jharkhand, SGSITS Indore', skippedRows: 4522, cycles: '2022–2026', status: 'Awaiting Manual Review', note: 'Quarantined out of production cutoffs (7,597 total unresolved JoSAA rows across 14 raw strings) until reviewer approves exact AISHE links.' },
  ];

  const statutorySources: TransparencySourceItem[] = [
    {
      name: 'All India Survey on Higher Education (AISHE)',
      authority: 'Ministry of Education, Government of India',
      role: 'Master institution directory & AISHE codes',
      license: 'Government Open Data License (GODL-India)',
      url: 'https://aishe.gov.in',
      attributionRequirement: 'Ministry of Education, Department of Higher Education, GOI',
    },
    {
      name: 'Joint Seat Allocation Authority (JoSAA)',
      authority: 'Ministry of Education / IITs & NITs Consortium',
      role: 'Official opening and closing ranks (IITs, NITs, IIITs, GFTIs)',
      license: 'Statutory Portal Terms (Official Table)',
      url: 'https://josaa.admissions.nic.in',
      attributionRequirement: 'JoSAA / National Informatics Centre (NIC)',
    },
    {
      name: 'Medical Counselling Committee (MCC / DGHS)',
      authority: 'Ministry of Health and Family Welfare (MoHFW)',
      role: 'NEET UG All India Quota, Deemed, and Central allotment cutoffs',
      license: 'Statutory Portal Terms',
      url: 'https://mcc.nic.in',
      attributionRequirement: 'DGHS / MCC / Ministry of Health and Family Welfare',
    },
    {
      name: 'National Institutional Ranking Framework (NIRF)',
      authority: 'Ministry of Education, Government of India',
      role: 'Institutional ranks, DCS audited placements and median salaries',
      license: 'Public Educational Data',
      url: 'https://www.nirfindia.org',
      attributionRequirement: 'National Institutional Ranking Framework, MoE',
    },
    {
      name: 'All India Council for Technical Education (AICTE)',
      authority: 'Ministry of Education, Statutory Body under AICTE Act, 1987',
      role: 'Approved programs, approved intakes, and Extension of Approval (EoA)',
      license: 'Public Educational Data',
      url: 'https://www.aicte-india.org',
      attributionRequirement: 'AICTE, New Delhi',
    },
    {
      name: 'National Assessment and Accreditation Council (NAAC)',
      authority: 'UGC Autonomous Statutory Body',
      role: 'Institutional CGPA, legacy grades, and MBGL Binary Levels',
      license: 'Public Accreditation Registry',
      url: 'https://naac.gov.in',
      attributionRequirement: 'NAAC Bengaluru',
    },
    {
      name: 'National Board of Accreditation (NBA)',
      authority: 'Autonomous Statutory Body under Washington Accord',
      role: 'Program-level engineering and technical accreditations',
      license: 'Public Accreditation Registry',
      url: 'https://www.nbaind.org',
      attributionRequirement: 'NBA India',
    },
    {
      name: 'Consortium of National Law Universities (CLAT)',
      authority: 'Consortium of NLUs',
      role: 'National Law University round-wise admission ranks',
      license: 'Public Admissions Records',
      url: 'https://consortiumofnlus.ac.in',
      attributionRequirement: 'Consortium of National Law Universities',
    },
  ];

  return {
    neutralityCharter: {
      title: 'CareerPilot Institutional Neutrality & Student Charter',
      statement:
        'CareerPilot College Finder operates on an uncompromising charter of algorithmic neutrality, institutional independence, and student-first data ethics. Our recommendations exist solely to guide students and families to honest decisions.',
      pillars: [
        {
          title: 'Zero Paid Rankings',
          commitment:
            'No college or university can pay to be listed, boost its search ranking, appear prominently, or alter its calculated admission probability.',
          enforcement:
            'All rankings originate strictly from statutory bodies (NIRF, NAAC). Algorithms contain zero sponsored weight coefficients.',
        },
        {
          title: 'Zero Student Lead Selling',
          commitment:
            'We strictly refuse to sell student phone numbers, email addresses, names, or entrance ranks to private coaching centres, admission sales agents, or marketing agencies.',
          enforcement:
            'Student data is handled under DPDP principles with ephemeral scorecard parsing and one-click atomic erasure (DELETE /colleges/user/data).',
        },
        {
          title: 'Zero Sponsored Placement in Choice Lists',
          commitment:
            'Choice-list order and round-wise counselling copilot recommendations follow deterministic mathematical expected-utility logic based purely on student preferences and historical cutoffs.',
          enforcement:
            'The choice-list builder code is open to student inspection; every choice explains why it was selected (Dream, Realistic, Safe).',
        },
        {
          title: 'Audited Primary Sources with Provenance',
          commitment:
            'Every cutoff, seat matrix, fee, and salary fact links to its verified primary source, academic year, and SHA-256 document checksum.',
          enforcement:
            'Cryptographic trust receipts are accessible per college at /colleges/:id/receipt.',
        },
      ],
    },
    statutorySources,
    domainFreshness,
    methodologyOverview: {
      predictorModel:
        'Log-normal closing rank distribution model ln(R) ~ N(mu, sigma^2) mapping multiplicative rank movements to Gaussian probabilities.',
      varianceShrinkage:
        'Empirical Bayes shrinkage shrinking sparse or short time-series variance towards branch and tier priors to prevent variance collapse.',
      monotonicityGuarantee:
        'Strict cumulative distribution function monotonicity guaranteeing that a better rank receives an equal or higher admission probability across all choices.',
      trueCostRoi:
        'Audited NIRF DCS median packages compared against 4-year tuition fees to compute true net return and debt-payback period in years.',
      studentInsightPrivacy:
        'Minimum-count suppression (k >= 5) requiring at least 5 student reviews before aggregate ratings or review comments are unlocked, preventing individual identification.',
    },
    backtestAccuracy: {
      model: 'v2.1-calibrated-2026',
      date: '2026-11-12',
      brierScore2026: 0.1578,
      baselineBrier2026: 0.1800,
      brierScore3Year: 0.1668,
      baselineBrier3Year: 0.1769,
      improvementPercent: 5.71,
      improvementPercent2026: 12.29,
      coverage80PercentInterval: 79.9,
      coverage2026Untouched: 81.2,
      yearsBeatingBaseline: '2 of 3 years (2025, 2026; trails the baseline in 2024 under every protocol)',
      holdoutYears: 'LOYO & Walk-Forward (2024–2026); for production weights, 2024/2025 after-calibration metrics are in-sample, only 2026 (+12.29%) is a clean out-of-sample test, and the model trails the baseline in 2024 under every protocol (-3.37% LOYO OOS, -5.72% uncalibrated, -2.58% in-sample)',
    },
    correctionsLog,
    knownCoverageGaps,
    grievanceRedressal: {
      officer: 'Data Protection & Grievance Redressal Officer',
      email: 'grievance@careerpilot.in',
      address: 'CareerPilot Education Technologies Pvt Ltd, Bengaluru, Karnataka, India',
      responseSla: '48 business hours for data verification inquiries; 7 days for correction resolution',
    },
  };
}
