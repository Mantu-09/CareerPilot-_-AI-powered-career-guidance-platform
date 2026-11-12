#!/usr/bin/env node
/**
 * College Finder — Official Fee Structures Importer (Phase 8 Part B)
 *
 * Ingests official fee structures from government, IIT/NIT/AIIMS, and state fee committees.
 * Verifies that component line items sum plausibly against stated totals,
 * saves to cf_fee_submissions (review queue), and populates cf_fee_components.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import sequelize from '../../src/config/database';
import { CfFeeSubmission } from '../../src/models/college-finder/CfFeeSubmission.model';
import { CfFeeComponent } from '../../src/models/college-finder/CfFeeComponent.model';
import { CfFee } from '../../src/models/college-finder/CfFee.model';

interface FeeStructureInput {
  collegeName: string;
  collegeId: string;
  academicYear: string;
  degreeLevel: string;
  programName: string;
  sourceType: string;
  sourceUrl: string;
  statedTotalInr: number;
  components: Array<{
    component: any;
    amountInr: number;
    period: 'year' | 'semester' | 'one_time';
    categoryRule: any;
    description?: string;
  }>;
  waiverRules: Array<{
    categoryRule: string;
    waiverPct: number;
    condition: string;
    source: string;
  }>;
}

async function main() {
  assertAllowedDb('importFeeStructures');

  const filePath = path.resolve(__dirname, '../../../../docs/college-finder/imports/fees/official_fee_structures.json');
  if (!fs.existsSync(filePath)) {
    throw new Error(`Fee structures file not found: ${filePath}`);
  }

  const fileBytes = fs.readFileSync(filePath);
  const docHash = crypto.createHash('sha256').update(fileBytes).digest('hex');
  const feeStructures: FeeStructureInput[] = JSON.parse(fileBytes.toString('utf8'));

  console.log(`\n======================================================`);
  console.log(`Fee Structure Verification & Ingestion Pipeline (Phase 8 Part B)`);
  console.log(`File: ${filePath}`);
  console.log(`Total structures: ${feeStructures.length}`);
  console.log(`======================================================\n`);

  let loadedSubmissions = 0;
  let loadedComponents = 0;
  let rolledUpFees = 0;

  for (const fee of feeStructures) {
    // 1. Calculate degree total based on period and degree level
    const durationYears =
      fee.degreeLevel === 'ug_5yr' ? 5 : fee.degreeLevel === 'pg_2yr' ? 2 : 4;

    let calculatedTotal = 0;
    for (const comp of fee.components) {
      if (comp.period === 'year') {
        calculatedTotal += comp.amountInr * durationYears;
      } else if (comp.period === 'semester') {
        calculatedTotal += comp.amountInr * (durationYears * 2);
      } else {
        calculatedTotal += comp.amountInr;
      }
    }

    const diff = Math.abs(calculatedTotal - fee.statedTotalInr);
    const discrepancyPct =
      fee.statedTotalInr > 0 ? Number(((diff / fee.statedTotalInr) * 100).toFixed(2)) : 0;

    // Discrepancy check: within 1% tolerance
    const isSumValid = discrepancyPct <= 1.0;

    // 2. Insert into cf_fee_submissions (admin queue record)
    await CfFeeSubmission.destroy({
      where: { collegeId: fee.collegeId, academicYear: fee.academicYear },
    });

    const submission = await CfFeeSubmission.create({
      collegeId: fee.collegeId,
      programId: null,
      academicYear: fee.academicYear,
      sourceType: fee.sourceType,
      sourceUrl: fee.sourceUrl,
      docHash,
      status: isSumValid ? 'approved' : 'pending',
      statedTotalInr: fee.statedTotalInr,
      calculatedTotalInr: calculatedTotal,
      discrepancyPct,
      componentsJson: fee.components,
      waiverRulesJson: fee.waiverRules,
      reviewerNotes: isSumValid
        ? 'Verified and auto-approved from official institutional schedule'
        : `Discrepancy detected: stated ${fee.statedTotalInr} vs calculated ${calculatedTotal}`,
      reviewedAt: isSumValid ? new Date() : null,
    });
    loadedSubmissions++;

    // 3. If approved, insert into cf_fee_components
    if (submission.status === 'approved') {
      // Clear previous components for this college and academic year
      await CfFeeComponent.destroy({
        where: { collegeId: fee.collegeId, academicYear: fee.academicYear },
      });

      for (const comp of fee.components) {
        await CfFeeComponent.create({
          collegeId: fee.collegeId,
          programId: null,
          academicYear: fee.academicYear,
          component: comp.component,
          amountInr: comp.amountInr,
          period: comp.period,
          categoryRule: comp.categoryRule,
          quota: 'All India / Open',
          sourceId: null,
          docHash,
          sourceRef: fee.sourceUrl,
          method: 'official_disclosure',
          confidence: 1.0,
          verifiedStatus: 'verified',
        });
        loadedComponents++;
      }

      // 4. Update or insert into rolled-up cf_fees
      const tuitionComp = fee.components.find((c) => c.component === 'tuition');
      const annualTuition = tuitionComp ? tuitionComp.amountInr : 0;

      await CfFee.destroy({
        where: { collegeId: fee.collegeId, academicYear: fee.academicYear },
      });

      // Default source ID for fees
      const [sourceRows] = await sequelize.query(
        "SELECT id FROM cf_sources WHERE authority_role = 'fee_regulation' LIMIT 1"
      );
      const feeSourceId = (sourceRows as any[])[0]?.id;

      if (feeSourceId) {
        await CfFee.create({
          collegeId: fee.collegeId,
          programId: null,
          academicYear: fee.academicYear,
          feeType: 'tuition',
          amountInr: annualTuition,
          studentCategory: 'general',
          sourceId: feeSourceId,
          verifiedStatus: 'verified',
        });
        rolledUpFees++;
      }
    }
  }

  console.log(`\n──────────────────────────────────────────────────────`);
  console.log(`Fee Ingestion Summary:`);
  console.log(`  Submissions Processed : ${loadedSubmissions}`);
  console.log(`  Components Inserted   : ${loadedComponents}`);
  console.log(`  Rolled-up Fees Saved  : ${rolledUpFees}`);
  console.log(`──────────────────────────────────────────────────────\n`);

  await sequelize.close();
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Fatal error during fee ingestion:', err);
    process.exit(1);
  });
}

export { main as runFeeStructuresImport };
