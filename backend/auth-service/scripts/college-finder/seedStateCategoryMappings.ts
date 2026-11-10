#!/usr/bin/env node
/**
 * College Finder — Seed State Category Mappings (Phase 9 Task 2)
 *
 * Populates cf_state_category_mappings table idempotently with official rule packs
 * for Maharashtra, Karnataka, Tamil Nadu, West Bengal, and Uttar Pradesh.
 */

import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import sequelize from '../../src/config/database';
import { CfStateCategoryMapping } from '../../src/models/college-finder/CfStateCategoryMapping.model';
import { STATE_CATEGORY_DEFINITIONS } from '../../src/services/college-finder/adapters/stateCategoryRules';

async function main() {
  assertAllowedDb('seedStateCategoryMappings');

  console.log(`\n======================================================`);
  console.log(`Seeding State Category & Quota Mappings (Phase 9 Task 2)`);
  console.log(`Total rule pack definitions: ${STATE_CATEGORY_DEFINITIONS.length}`);
  console.log(`======================================================\n`);

  let inserted = 0;
  let updated = 0;

  for (const def of STATE_CATEGORY_DEFINITIONS) {
    const [record, created] = await CfStateCategoryMapping.findOrCreate({
      where: {
        state: def.state,
        counsellingBody: def.counsellingBody,
        stateCategoryCode: def.stateCategoryCode,
      },
      defaults: {
        canonicalCategory: def.canonicalCategory,
        genderPool: def.genderPool,
        quotaScope: def.quotaScope,
        subReservation: def.subReservation,
        description: def.description,
        citationRuleRef: def.citationRuleRef,
      },
    });

    if (created) {
      inserted++;
    } else {
      await record.update({
        canonicalCategory: def.canonicalCategory,
        genderPool: def.genderPool,
        quotaScope: def.quotaScope,
        subReservation: def.subReservation,
        description: def.description,
        citationRuleRef: def.citationRuleRef,
      });
      updated++;
    }
  }

  console.log(`✅ State Category Mappings seeded: ${inserted} inserted, ${updated} updated.`);
  await sequelize.close();
}

main().catch((err) => {
  console.error('Failed to seed state category mappings:', err);
  process.exit(1);
});
