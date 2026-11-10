import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('cleanUnauthorizedCrosswalk');

  console.log('🧹 Cleaning unapproved NIELIT rows and false matches from cf_institute_codes...');

  // 1. Erroneous Tezpur match (linked to RK University C-130)
  const [tezpurDeleted]: any = await sequelize.query(`
    DELETE FROM cf_institute_codes 
    WHERE scheme = 'JOSAA' AND code LIKE '%tezpur%'
    RETURNING code, name_in_source, college_id;
  `);
  console.log('Deleted erroneous Tezpur crosswalk row:', tezpurDeleted);

  // 2. All NIELIT rows (user: "Do not insert any NIELIT link; wait for my approval")
  const [nielitDeleted]: any = await sequelize.query(`
    DELETE FROM cf_institute_codes 
    WHERE scheme = 'JOSAA' AND (
      code ILIKE '%nielit%' OR name_in_source ILIKE '%electronics and information technology%'
    )
    RETURNING code, name_in_source, college_id;
  `);
  console.log('Deleted unapproved NIELIT crosswalk rows:', nielitDeleted);

  // 3. Remove cutoffs associated with those deleted crosswalk entries if any exist
  const [deletedCutoffs]: any = await sequelize.query(`
    DELETE FROM cf_cutoffs
    WHERE exam_code IN ('JEE-Main', 'JEE-Advanced', 'JOSAA')
      AND college_id IN (
        SELECT id FROM cf_colleges WHERE name ILIKE '%NIELIT%' OR name ILIKE '%Electronics and Information Technology%'
        OR id = '05370213-90d1-419b-aa90-b9dfc44655f4'
      )
    RETURNING id;
  `);
  console.log(`Deleted ${deletedCutoffs.length} cutoffs linked to unapproved institutes.`);

  const [count]: any = await sequelize.query(`SELECT count(*)::int as count FROM cf_institute_codes WHERE scheme = 'JOSAA';`);
  console.log(`Remaining confirmed cf_institute_codes (scheme='JOSAA'): ${count[0].count}`);

  await sequelize.close();
}

main().catch(console.error);
