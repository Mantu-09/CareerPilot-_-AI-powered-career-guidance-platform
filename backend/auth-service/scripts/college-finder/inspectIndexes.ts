import sequelize from '../../src/config/database';

async function main() {
  const [indexes]: any = await sequelize.query(`
    SELECT indexname, indexdef 
    FROM pg_indexes 
    WHERE tablename = 'cf_cutoffs';
  `);
  console.log('INDEXES ON cf_cutoffs:');
  console.log(JSON.stringify(indexes, null, 2));
  await sequelize.close();
}

main().catch(console.error);
