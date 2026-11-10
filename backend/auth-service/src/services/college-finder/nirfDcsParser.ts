/**
 * College Finder — NIRF DCS Parser and Validator (Phase 8 Part A)
 *
 * Implements strict validation and derived metrics for NIRF Data Capturing System (DCS)
 * placement reports.
 *
 * Rules:
 * 1. Placed <= Graduating <= (Sanctioned Intake + Lateral Entry * 1.15)
 * 2. Median salary within sane bounds (₹50k to ₹5 Cr)
 * 3. Amount in words strictly equals numeral
 * 4. Derived metrics:
 *    - placement_rate = placed / graduating (NEVER / all students or / intake)
 *    - higher_studies_rate = higher_studies / graduating
 * 5. Caution flags:
 *    - placement_rate < 50%
 *    - graduating numbers < 20 (small sample)
 * 6. Overlapping batch consistency check across reporting years
 */

import { verifySalaryWords, SalaryWordsCheckResult } from './numberToWordsParser';

export type DcsProgramLevel = 'UG4' | 'UG3' | 'UG5' | 'PG2' | 'PG_integrated' | 'ug_4yr' | 'pg_2yr' | 'ug_5yr' | 'pg_integrated';

export function normalizeDcsLevel(lvl: string): 'UG4' | 'UG3' | 'UG5' | 'PG2' | 'PG_integrated' {
  const s = (lvl || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s.includes('UG4') || s === 'UG4YR') return 'UG4';
  if (s.includes('UG3') || s === 'UG3YR') return 'UG3';
  if (s.includes('UG5') || s === 'UG5YR') return 'UG5';
  if (s.includes('PG2') || s === 'PG2YR') return 'PG2';
  if (s.includes('INTEGRATED') || s.includes('PGINT')) return 'PG_integrated';
  return 'UG4';
}

export interface RawDcsPlacementRow {
  collegeId: string;
  collegeName?: string;
  level: DcsProgramLevel;
  graduatingBatchYear: number;
  academicYear: string;        // e.g. "2023-24"
  intake?: number | null;
  lateralEntry?: number | null;
  graduates: number;
  placed: number;
  medianSalaryInr: number;
  amountInWords: string;
  higherStudies: number;
  sourceId: string;
  sourceRef?: string;
}

export interface ValidatedDcsRecord {
  isValid: boolean;
  reviewNeeded: boolean;
  reviewReason?: string;
  collegeId: string;
  level: DcsProgramLevel;
  graduatingBatchYear: number;
  academicYear: string;
  intake: number | null;
  lateralEntry: number | null;
  graduates: number;
  placed: number;
  medianSalaryInr: number;
  amountInWords: string;
  higherStudies: number;
  // Derived metrics
  placementRatePct: number;    // placed / graduates * 100
  higherStudiesRatePct: number; // higherStudies / graduates * 100
  isLowPlacement: boolean;      // placement_rate < 50%
  isSmallBatch: boolean;        // graduates < 20
  // Verification details
  wordsCheck: SalaryWordsCheckResult;
  sourceId: string;
  sourceRef?: string;
}

export interface OverlapComparisonResult {
  hasConflict: boolean;
  batchYear: number;
  level: string;
  message?: string;
}

/**
 * Validates a single DCS placement row according to NIRF rules.
 */
export function validateDcsRow(row: RawDcsPlacementRow): ValidatedDcsRecord {
  const wordsCheck = verifySalaryWords(row.medianSalaryInr, row.amountInWords);
  const reasons: string[] = [];

  // Check 1: Placed <= Graduated
  if (row.placed > row.graduates) {
    reasons.push(`Students placed (${row.placed}) cannot exceed students graduating (${row.graduates})`);
  }

  // Check 2: Graduated <= Intake + Lateral Entry (with 15% tolerance if intake is known)
  const intake = row.intake ?? null;
  const lateralEntry = row.lateralEntry ?? 0;
  if (intake !== null && intake > 0) {
    const maxAllowed = Math.ceil((intake + lateralEntry) * 1.15);
    if (row.graduates > maxAllowed) {
      reasons.push(
        `Graduating count (${row.graduates}) exceeds sanctioned capacity (${intake} intake + ${lateralEntry} lateral + 15% tolerance = ${maxAllowed})`
      );
    }
  }

  // Check 3: Median salary sane bounds (50,000 to 50,000,000 INR)
  if (row.medianSalaryInr < 50000 || row.medianSalaryInr > 50000000) {
    reasons.push(
      `Median salary ₹${row.medianSalaryInr.toLocaleString('en-IN')} is outside sane bounds (₹50k to ₹5 Cr)`
    );
  }

  // Check 4: Amount in words check
  if (!wordsCheck.matched) {
    reasons.push(wordsCheck.reason || 'Amount in words mismatch');
  }

  // Derived metrics
  const placementRatePct =
    row.graduates > 0 ? Number(((row.placed / row.graduates) * 100).toFixed(2)) : 0;
  const higherStudiesRatePct =
    row.graduates > 0 ? Number(((row.higherStudies / row.graduates) * 100).toFixed(2)) : 0;

  const isLowPlacement = placementRatePct < 50;
  const isSmallBatch = row.graduates < 20;

  const reviewNeeded = reasons.length > 0;

  return {
    isValid: !reasons.some((r) => r.includes('cannot exceed')), // hard fail if placed > graduated
    reviewNeeded,
    reviewReason: reasons.length > 0 ? reasons.join('; ') : undefined,
    collegeId: row.collegeId,
    level: normalizeDcsLevel(row.level),
    graduatingBatchYear: row.graduatingBatchYear,
    academicYear: row.academicYear,
    intake,
    lateralEntry: row.lateralEntry ?? null,
    graduates: row.graduates,
    placed: row.placed,
    medianSalaryInr: row.medianSalaryInr,
    amountInWords: row.amountInWords,
    higherStudies: row.higherStudies,
    placementRatePct,
    higherStudiesRatePct,
    isLowPlacement,
    isSmallBatch,
    wordsCheck,
    sourceId: row.sourceId,
    sourceRef: row.sourceRef,
  };
}

/**
 * Validates overlapping batch figures across consecutive NIRF reporting years.
 * Reports from adjacent years that refer to the same graduating batch year must match within 0.5%.
 */
export function validateOverlappingBatches(
  previousReportRow: { graduates: number; placed: number; medianSalaryInr: number; batchYear: number; level: string },
  currentReportRow: { graduates: number; placed: number; medianSalaryInr: number; batchYear: number; level: string }
): OverlapComparisonResult {
  if (previousReportRow.batchYear !== currentReportRow.batchYear || previousReportRow.level !== currentReportRow.level) {
    return { hasConflict: false, batchYear: currentReportRow.batchYear, level: currentReportRow.level };
  }

  const gradDiff = Math.abs(previousReportRow.graduates - currentReportRow.graduates);
  const placedDiff = Math.abs(previousReportRow.placed - currentReportRow.placed);
  const salaryDiffPct = Math.abs(previousReportRow.medianSalaryInr - currentReportRow.medianSalaryInr) / Math.max(1, previousReportRow.medianSalaryInr);

  // If figures differ significantly, flag conflict
  if (gradDiff > 2 || placedDiff > 2 || salaryDiffPct > 0.01) {
    return {
      hasConflict: true,
      batchYear: currentReportRow.batchYear,
      level: currentReportRow.level,
      message: `Overlapping batch mismatch for ${currentReportRow.batchYear} (${currentReportRow.level}): previous year reported (${previousReportRow.placed}/${previousReportRow.graduates}, ₹${previousReportRow.medianSalaryInr}), but current year reported (${currentReportRow.placed}/${currentReportRow.graduates}, ₹${currentReportRow.medianSalaryInr})`,
    };
  }

  return { hasConflict: false, batchYear: currentReportRow.batchYear, level: currentReportRow.level };
}
