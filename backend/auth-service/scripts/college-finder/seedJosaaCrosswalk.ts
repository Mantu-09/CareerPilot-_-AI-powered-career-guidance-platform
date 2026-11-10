/**
 * College Finder — JoSAA Crosswalk Seeder
 * Phase 2 Task 4: Populates cf_institute_codes for all 23 IITs, 31 NITs, and IIITs
 * by resolving JoSAA standard institute names against cf_colleges.
 *
 * Enforces:
 *   - assertAllowedDb('seedJosaaCrosswalk')
 *   - 100% Parameterized queries
 *   - Idempotent upserts (ON CONFLICT DO NOTHING)
 */

import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, selectRows } from '../../src/models/college-finder/db-helpers';
import { resolveJosaaInstitute, normalizeInstituteName } from '../../src/services/college-finder/josaaInstituteResolver';

export const JOSAA_KNOWN_INSTITUTES: Array<{
  name: string;
  type: 'IIT' | 'NIT' | 'IIIT' | 'GFTI';
  cityOrState?: string;
}> = [
  // ── 23 IITs ───────────────────────────────────────────────────────────────
  { name: 'Indian Institute of Technology Bhubaneswar', type: 'IIT' },
  { name: 'Indian Institute of Technology Bombay', type: 'IIT' },
  { name: 'Indian Institute of Technology Mandi', type: 'IIT' },
  { name: 'Indian Institute of Technology Delhi', type: 'IIT' },
  { name: 'Indian Institute of Technology Indore', type: 'IIT' },
  { name: 'Indian Institute of Technology Kharagpur', type: 'IIT' },
  { name: 'Indian Institute of Technology Hyderabad', type: 'IIT' },
  { name: 'Indian Institute of Technology Jodhpur', type: 'IIT' },
  { name: 'Indian Institute of Technology Kanpur', type: 'IIT' },
  { name: 'Indian Institute of Technology Madras', type: 'IIT' },
  { name: 'Indian Institute of Technology Gandhinagar', type: 'IIT' },
  { name: 'Indian Institute of Technology Patna', type: 'IIT' },
  { name: 'Indian Institute of Technology Roorkee', type: 'IIT' },
  { name: 'Indian Institute of Technology (ISM) Dhanbad', type: 'IIT' },
  { name: 'Indian Institute of Technology Ropar', type: 'IIT' },
  { name: 'Indian Institute of Technology (BHU) Varanasi', type: 'IIT' },
  { name: 'Indian Institute of Technology Guwahati', type: 'IIT' },
  { name: 'Indian Institute of Technology Bhilai', type: 'IIT' },
  { name: 'Indian Institute of Technology Goa', type: 'IIT' },
  { name: 'Indian Institute of Technology Palakkad', type: 'IIT' },
  { name: 'Indian Institute of Technology Tirupati', type: 'IIT' },
  { name: 'Indian Institute of Technology Jammu', type: 'IIT' },
  { name: 'Indian Institute of Technology Dharwad', type: 'IIT' },

  // ── 31 NITs ───────────────────────────────────────────────────────────────
  { name: 'National Institute of Technology, Agartala', type: 'NIT' },
  { name: 'Motilal Nehru National Institute of Technology Allahabad', type: 'NIT' },
  { name: 'Maulana Azad National Institute of Technology Bhopal', type: 'NIT' },
  { name: 'National Institute of Technology Calicut', type: 'NIT' },
  { name: 'National Institute of Technology Delhi', type: 'NIT' },
  { name: 'National Institute of Technology Durgapur', type: 'NIT' },
  { name: 'National Institute of Technology Goa', type: 'NIT' },
  { name: 'National Institute of Technology Hamirpur', type: 'NIT' },
  { name: 'Malaviya National Institute of Technology Jaipur', type: 'NIT' },
  { name: 'Dr. B R Ambedkar National Institute of Technology, Jalandhar', type: 'NIT' },
  { name: 'National Institute of Technology, Jamshedpur', type: 'NIT' },
  { name: 'National Institute of Technology, Kurukshetra', type: 'NIT' },
  { name: 'National Institute of Technology, Manipur', type: 'NIT' },
  { name: 'National Institute of Technology, Meghalaya', type: 'NIT' },
  { name: 'National Institute of Technology, Mizoram', type: 'NIT' },
  { name: 'National Institute of Technology, Nagaland', type: 'NIT' },
  { name: 'National Institute of Technology, Patna', type: 'NIT' },
  { name: 'National Institute of Technology, Puducherry', type: 'NIT' },
  { name: 'National Institute of Technology, Raipur', type: 'NIT' },
  { name: 'National Institute of Technology, Rourkela', type: 'NIT' },
  { name: 'National Institute of Technology, Sikkim', type: 'NIT' },
  { name: 'National Institute of Technology, Silchar', type: 'NIT' },
  { name: 'National Institute of Technology, Srinagar', type: 'NIT' },
  { name: 'National Institute of Technology Karnataka, Surathkal', type: 'NIT' },
  { name: 'National Institute of Technology, Warangal', type: 'NIT' },
  { name: 'Sardar Vallabhbhai National Institute of Technology, Surat', type: 'NIT' },
  { name: 'Visvesvaraya National Institute of Technology, Nagpur', type: 'NIT' },
  { name: 'National Institute of Technology, Andhra Pradesh', type: 'NIT' },
  { name: 'National Institute of Technology, Uttarakhand', type: 'NIT' },
  { name: 'Indian Institute of Engineering Science and Technology, Shibpur', type: 'NIT' },
  { name: 'National Institute of Technology, Tiruchirappalli', type: 'NIT' },

  // ── IIITs ─────────────────────────────────────────────────────────────────
  { name: 'Atal Bihari Vajpayee Indian Institute of Information Technology & Management Gwalior', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology, Allahabad', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology, Design & Manufacturing, Kancheepuram', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology, Design & Manufacturing, Jabalpur', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology, Design & Manufacturing, Kurnool', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Guwahati', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Kota', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Sri City, Chittoor', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Vadodara', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Kalyani', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Kilohrad, Sonepat', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Una, Himachal Pradesh', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Lucknow', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Dharwad', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Kottayam', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Senapati, Manipur', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Nagpur', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Pune', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Ranchi', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Surat', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Bhopal', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Bhagalpur', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Agartala', type: 'IIIT' },
  { name: 'Indian Institute of Information Technology Raichur, Karnataka', type: 'IIIT' },
];

async function main(): Promise<void> {
  await assertAllowedDb('seedJosaaCrosswalk');
  console.log('\n🏛️  Seeding JoSAA Crosswalk in cf_institute_codes...\n');

  let resolvedCount = 0;
  let unresolvedCount = 0;
  const unresolvedList: string[] = [];

  for (const item of JOSAA_KNOWN_INSTITUTES) {
    const res = await resolveJosaaInstitute(item.name, sequelize);
    if (res.isResolved && res.collegeId) {
      resolvedCount++;
      console.log(`  ✅ [${item.type}] ${item.name} -> ${res.collegeName} (conf: ${res.confidence.toFixed(2)})`);
    } else {
      unresolvedCount++;
      unresolvedList.push(`${item.type}: ${item.name}`);
      console.log(`  ❌ [${item.type}] ${item.name} -> UNRESOLVED`);
    }
  }

  console.log(`\nCrosswalk Summary:`);
  console.log(`  Total institutes checked : ${JOSAA_KNOWN_INSTITUTES.length}`);
  console.log(`  Successfully resolved    : ${resolvedCount}`);
  console.log(`  Unresolved               : ${unresolvedCount}`);

  if (unresolvedCount > 0) {
    console.warn(`\n⚠️ Unresolved institutes:`, unresolvedList);
  }
}

main().catch((err) => {
  console.error('Fatal error seeding JoSAA crosswalk:', err);
  process.exit(1);
});
