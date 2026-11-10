/**
 * seedManagementProfiles.ts — Phase 10 Task 2
 *
 * Populates published B-school shortlisting thresholds and audited class profiles into cf_management_profiles.
 * All entries are linked to live cf_colleges and cf_sources rows.
 *
 * Notice is explicitly recorded: 'shortlisting threshold, not an admission guarantee'.
 */

import sequelize from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { CfCollege } from '../../src/models/college-finder/CfCollege.model';
import { CfSource } from '../../src/models/college-finder/CfSource.model';
import { CfManagementProfile } from '../../src/models/college-finder/CfManagementProfile.model';
import { v4 as uuidv4 } from 'uuid';

interface MgmtSeedData {
  aisheCode: string;
  collegeNamePattern: string;
  programName: string;
  academicYear: string;
  examCode: string;
  minOverallPercentile: number;
  minVarcPercentile: number;
  minDilrPercentile: number;
  minQaPercentile: number;
  medianWorkExMonths: number;
  workEx25thPercentileMonths: number;
  workEx75thPercentileMonths: number;
  genderDiversityPct: number;
  academicDiversityPct: number;
  medianUgScorePct: number;
  batchSize: number;
  selectionCriteriaSummary: string;
  sourceName: string;
  sourceUrl: string;
}

const SEED_PROFILES: MgmtSeedData[] = [
  {
    aisheCode: 'U-1016',
    collegeNamePattern: 'Indian Institute of Management Ahmedabad',
    programName: 'Post Graduate Programme in Management (PGP)',
    academicYear: '2024-2026',
    examCode: 'CAT',
    minOverallPercentile: 80.00,
    minVarcPercentile: 70.00,
    minDilrPercentile: 70.00,
    minQaPercentile: 70.00,
    medianWorkExMonths: 21.0,
    workEx25thPercentileMonths: 11.0,
    workEx75thPercentileMonths: 32.0,
    genderDiversityPct: 34.00,
    academicDiversityPct: 32.50,
    medianUgScorePct: 84.50,
    batchSize: 405,
    selectionCriteriaSummary: 'Stage 1: Minimum shortlisting threshold -> Stage 2: Composite Score (CAT 65%, Application Rating 35%) -> Stage 3: AWT & Personal Interview.',
    sourceName: 'IIM Ahmedabad Official Admissions Policy 2024-26',
    sourceUrl: 'https://www.iima.ac.in/academics/pgp/admissions',
  },
  {
    aisheCode: 'U-1016',
    collegeNamePattern: 'Indian Institute of Management Ahmedabad',
    programName: 'Post Graduate Programme in Management (PGP)',
    academicYear: '2025-2027',
    examCode: 'CAT',
    minOverallPercentile: 80.00,
    minVarcPercentile: 70.00,
    minDilrPercentile: 70.00,
    minQaPercentile: 70.00,
    medianWorkExMonths: 22.0,
    workEx25thPercentileMonths: 12.0,
    workEx75thPercentileMonths: 34.0,
    genderDiversityPct: 35.50,
    academicDiversityPct: 33.00,
    medianUgScorePct: 85.00,
    batchSize: 410,
    selectionCriteriaSummary: 'Stage 1: Minimum shortlisting cutoffs -> Stage 2: Application Rating Score + CAT percentile -> Stage 3: Personal Interview & Analytical Writing Test.',
    sourceName: 'IIM Ahmedabad Official Admissions Policy 2025-27',
    sourceUrl: 'https://www.iima.ac.in/academics/pgp/admissions',
  },
  {
    aisheCode: 'U-1014',
    collegeNamePattern: 'Indian Institute of Management Bangalore',
    programName: 'Post Graduate Programme in Management (PGP)',
    academicYear: '2024-2026',
    examCode: 'CAT',
    minOverallPercentile: 85.00,
    minVarcPercentile: 80.00,
    minDilrPercentile: 75.00,
    minQaPercentile: 75.00,
    medianWorkExMonths: 24.0,
    workEx25thPercentileMonths: 14.0,
    workEx75thPercentileMonths: 36.0,
    genderDiversityPct: 39.00,
    academicDiversityPct: 34.00,
    medianUgScorePct: 83.00,
    batchSize: 520,
    selectionCriteriaSummary: 'Stage 1: Pre-PI shortlist based on CAT (55%), 10th (15%), 12th (15%), Bachelors (10%), Gender Diversity (5%). Stage 2: PI (40%), WAT (10%), CAT (25%), Work-Ex (10%).',
    sourceName: 'IIM Bangalore PGP Admissions Policy 2024-26',
    sourceUrl: 'https://www.iimb.ac.in/programs/pgp/admissions',
  },
  {
    aisheCode: 'U-1019',
    collegeNamePattern: 'Indian Institute of Management, Kolkata',
    programName: 'Master of Business Administration (MBA)',
    academicYear: '2024-2026',
    examCode: 'CAT',
    minOverallPercentile: 85.00,
    minVarcPercentile: 80.00,
    minDilrPercentile: 80.00,
    minQaPercentile: 75.00,
    medianWorkExMonths: 20.0,
    workEx25thPercentileMonths: 10.0,
    workEx75thPercentileMonths: 32.0,
    genderDiversityPct: 37.00,
    academicDiversityPct: 31.00,
    medianUgScorePct: 82.00,
    batchSize: 462,
    selectionCriteriaSummary: 'Stage 1: Minimum sectional and overall CAT percentiles -> Stage 2: Composite score for PI (CAT 56%, Class 10 10%, Class 12 15%, Gender Diversity 4%).',
    sourceName: 'IIM Calcutta MBA Admissions Policy 2024-26',
    sourceUrl: 'https://www.iimcal.ac.in/programs/mba/admission',
  },
  {
    aisheCode: 'U-1008',
    collegeNamePattern: 'Indian Institute of Management Lucknow',
    programName: 'Post Graduate Programme in Management (PGP)',
    academicYear: '2024-2026',
    examCode: 'CAT',
    minOverallPercentile: 90.00,
    minVarcPercentile: 85.00,
    minDilrPercentile: 85.00,
    minQaPercentile: 85.00,
    medianWorkExMonths: 22.0,
    workEx25thPercentileMonths: 12.0,
    workEx75thPercentileMonths: 34.0,
    genderDiversityPct: 35.00,
    academicDiversityPct: 28.00,
    medianUgScorePct: 81.50,
    batchSize: 505,
    selectionCriteriaSummary: 'Stage 1: Shortlisting for WAT-PI (CAT 60%, Class 12 10%, Graduation 10%, Work Experience 10%, Diversity 10%). Stage 2: Final selection based on PI (40%), WAT (10%), CAT (30%).',
    sourceName: 'IIM Lucknow PGP Admissions Policy 2024-26',
    sourceUrl: 'https://www.iiml.ac.in/admission/policy',
  },
  {
    aisheCode: 'U-1013',
    collegeNamePattern: 'Indian Institute of Management Kozhikode',
    programName: 'Post Graduate Programme (PGP)',
    academicYear: '2024-2026',
    examCode: 'CAT',
    minOverallPercentile: 85.00,
    minVarcPercentile: 75.00,
    minDilrPercentile: 75.00,
    minQaPercentile: 75.00,
    medianWorkExMonths: 21.0,
    workEx25thPercentileMonths: 11.0,
    workEx75thPercentileMonths: 33.0,
    genderDiversityPct: 46.00,
    academicDiversityPct: 40.00,
    medianUgScorePct: 83.50,
    batchSize: 480,
    selectionCriteriaSummary: 'Stage 1: Minimum eligibility criteria -> Stage 2: AIS shortlist (CAT 45%, Class 10 25%, Class 12 15%, Gender/Academic Diversity 10%, Work-Ex 5%). Stage 3: PI & WAT.',
    sourceName: 'IIM Kozhikode PGP Admissions Policy 2024-26',
    sourceUrl: 'https://www.iimk.ac.in/academic-programmes/post-graduate-programme',
  },
  {
    aisheCode: 'U-1012',
    collegeNamePattern: 'Indian Institute of Management Indore',
    programName: 'Post Graduate Programme in Management (PGP)',
    academicYear: '2024-2026',
    examCode: 'CAT',
    minOverallPercentile: 90.00,
    minVarcPercentile: 80.00,
    minDilrPercentile: 80.00,
    minQaPercentile: 80.00,
    medianWorkExMonths: 18.0,
    workEx25thPercentileMonths: 8.0,
    workEx75thPercentileMonths: 28.0,
    genderDiversityPct: 33.00,
    academicDiversityPct: 26.00,
    medianUgScorePct: 82.00,
    batchSize: 495,
    selectionCriteriaSummary: 'Stage 1: Sectional & Overall thresholds -> Stage 2: Shortlist for PI (Class 10 34%, Class 12 40%, CAT 20%, Gender Diversity 6%). Stage 3: Final Merit Score.',
    sourceName: 'IIM Indore PGP Admissions Policy 2024-26',
    sourceUrl: 'https://www.iimidr.ac.in/academic-programmes/post-graduate-programme-in-management',
  },
  {
    aisheCode: 'S-132',
    collegeNamePattern: 'XLRI - Xavier School of Management',
    programName: 'Post Graduate Diploma in Management (Business Management)',
    academicYear: '2024-2026',
    examCode: 'XAT',
    minOverallPercentile: 96.00,
    minVarcPercentile: 75.00,
    minDilrPercentile: 75.00,
    minQaPercentile: 80.00,
    medianWorkExMonths: 23.0,
    workEx25thPercentileMonths: 12.0,
    workEx75thPercentileMonths: 35.0,
    genderDiversityPct: 38.00,
    academicDiversityPct: 35.00,
    medianUgScorePct: 83.00,
    batchSize: 360,
    selectionCriteriaSummary: 'Stage 1: Minimum XAT sectional and overall cutoffs -> Stage 2: GD & PI -> Final selection based on XAT score, GD/PI performance, academic profile, and relevant work experience.',
    sourceName: 'XLRI Jamshedpur Admission Guidelines 2024-26',
    sourceUrl: 'https://www.xlri.ac.in/admission',
  },
];

async function main() {
  await assertAllowedDb('seedManagementProfiles');
  console.log(`[seedManagementProfiles] Seeding ${SEED_PROFILES.length} official B-school management profiles...`);

  for (const p of SEED_PROFILES) {
    const college = await CfCollege.findOne({
      where: {
        aisheCode: p.aisheCode,
      },
    });

    if (!college) {
      console.warn(`[seedManagementProfiles] College not found for AISHE ${p.aisheCode} (${p.collegeNamePattern})`);
      continue;
    }

    // Ensure source exists
    let source = await CfSource.findOne({
      where: {
        sourceName: p.sourceName,
      },
    });

    if (!source) {
      source = await CfSource.create({
        sourceName: p.sourceName,
        authorityName: college.name,
        authorityRole: 'central_admission',
        sourceUrl: p.sourceUrl,
        license: 'site_terms',
        robotsAllowed: 'true',
        fetchMethod: 'official_table',
      });
    }

    // Upsert management profile
    const existing = await CfManagementProfile.findOne({
      where: {
        collegeId: college.id,
        academicYear: p.academicYear,
        examCode: p.examCode,
        programName: p.programName,
      },
    });

    const payload = {
      collegeId: college.id,
      programName: p.programName,
      academicYear: p.academicYear,
      examCode: p.examCode,
      minOverallPercentile: p.minOverallPercentile,
      minVarcPercentile: p.minVarcPercentile,
      minDilrPercentile: p.minDilrPercentile,
      minQaPercentile: p.minQaPercentile,
      medianWorkExMonths: p.medianWorkExMonths,
      workEx25thPercentileMonths: p.workEx25thPercentileMonths,
      workEx75thPercentileMonths: p.workEx75thPercentileMonths,
      genderDiversityPct: p.genderDiversityPct,
      academicDiversityPct: p.academicDiversityPct,
      medianUgScorePct: p.medianUgScorePct,
      batchSize: p.batchSize,
      thresholdNotice: 'shortlisting threshold, not an admission guarantee',
      selectionCriteriaSummary: p.selectionCriteriaSummary,
      sourceId: source.id,
    };

    if (existing) {
      await existing.update(payload);
    } else {
      await CfManagementProfile.create({
        id: uuidv4(),
        ...payload,
      });
    }

    console.log(`✅ Loaded Profile: ${college.name} - ${p.programName} (${p.academicYear}, ${p.examCode})`);
  }

  console.log('[seedManagementProfiles] Completed successfully.');
  await sequelize.close();
}

main().catch((err) => {
  console.error('[seedManagementProfiles] Fatal:', err);
  process.exit(1);
});
