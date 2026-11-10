import { sequelize } from '../../src/config/database';

async function main() {
  const [rkCutoffs]: any = await sequelize.query(`
    SELECT count(*)::int as count 
    FROM cf_cutoffs 
    WHERE college_id = '05370213-90d1-419b-aa90-b9dfc44655f4' -- C-130 RK University
  `);
  console.log('Cutoffs for RK University (from erroneous Tezpur match):', rkCutoffs[0].count);

  const [nielitCutoffs]: any = await sequelize.query(`
    SELECT c.name, count(*)::int as count
    FROM cf_cutoffs co
    JOIN cf_colleges c ON c.id = co.college_id
    WHERE c.name ILIKE '%NIELIT%' OR c.name ILIKE '%Electronics and Information Technology%'
    GROUP BY c.name;
  `);
  console.log('Cutoffs for NIELITs:', nielitCutoffs);

  await sequelize.close();
}

main().catch(console.error);
