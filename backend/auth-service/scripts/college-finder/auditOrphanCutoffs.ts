import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('auditOrphanCutoffs');

  console.log('=== AUDITING ORPHAN CUTOFFS ===');

  // 1. Group cf_cutoffs by year and check how many have college_id NOT IN current cf_institute_codes (scheme='JOSAA')
  const [orphanCounts]: any = await sequelize.query(`
    SELECT 
      c.year,
      count(*)::int as orphan_count,
      count(DISTINCT c.college_id)::int as distinct_orphan_colleges
    FROM cf_cutoffs c
    WHERE c.college_id NOT IN (
      SELECT college_id FROM cf_institute_codes WHERE scheme = 'JOSAA'
    )
    GROUP BY c.year
    ORDER BY c.year DESC;
  `);

  console.log('Orphan cutoffs by year (college_id not in cf_institute_codes where scheme=JOSAA):');
  console.table(orphanCounts);

  // 2. Identify the specific orphan colleges and their cutoff counts
  const [orphanColleges]: any = await sequelize.query(`
    SELECT 
      c.college_id,
      col.aishe_code,
      col.name as college_name,
      col.state,
      col.district,
      c.year,
      count(*)::int as cutoff_count
    FROM cf_cutoffs c
    LEFT JOIN cf_colleges col ON col.id = c.college_id
    WHERE c.college_id NOT IN (
      SELECT college_id FROM cf_institute_codes WHERE scheme = 'JOSAA'
    )
    GROUP BY c.college_id, col.aishe_code, col.name, col.state, col.district, c.year
    ORDER BY c.year DESC, cutoff_count DESC;
  `);

  console.log('\nOrphan colleges detail:');
  console.table(orphanColleges);

  // 3. Check if RK University (Tezpur false match) has cutoffs
  const [rkCutoffs]: any = await sequelize.query(`
    SELECT c.year, count(*)::int as count
    FROM cf_cutoffs c
    JOIN cf_colleges col ON col.id = c.college_id
    WHERE col.name ILIKE '%RK University%' OR c.college_id = 'd4819914-419e-4acf-801e-5587050dc7d5'
    GROUP BY c.year;
  `);
  console.log('\nRK University (false Tezpur link) cutoffs:', rkCutoffs);

  // 4. Check NIELIT cutoffs
  const [nielitCutoffs]: any = await sequelize.query(`
    SELECT c.year, col.name, count(*)::int as count
    FROM cf_cutoffs c
    JOIN cf_colleges col ON col.id = c.college_id
    WHERE col.name ILIKE '%NIELIT%' OR col.name ILIKE '%National Institute of Electronics%'
    GROUP BY c.year, col.name;
  `);
  console.log('\nNIELIT cutoffs:', nielitCutoffs);

  await sequelize.close();
}

main().catch(console.error);
