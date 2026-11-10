import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('checkCutoffsProgress');
  const [res]: any = await sequelize.query(`
    SELECT year, round, count(*)::int as count
    FROM cf_cutoffs
    GROUP BY year, round
    ORDER BY year DESC, round::int ASC;
  `);
  console.table(res);

  const [total]: any = await sequelize.query(`
    SELECT year, count(*)::int as year_total, count(DISTINCT college_id)::int as colleges
    FROM cf_cutoffs
    GROUP BY year
    ORDER BY year DESC;
  `);
  console.table(total);

  await sequelize.close();
}

main().catch(console.error);
