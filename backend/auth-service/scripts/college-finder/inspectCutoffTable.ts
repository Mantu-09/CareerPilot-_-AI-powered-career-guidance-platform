import sequelize from '../../src/config/database';

async function main() {
  const [cols] = await sequelize.query(`
    SELECT column_name, data_type, is_nullable 
    FROM information_schema.columns 
    WHERE table_name = 'cf_cutoffs' 
    ORDER BY ordinal_position;
  `);
  console.log('CF_CUTOFFS COLUMNS:');
  console.log(JSON.stringify(cols, null, 2));

  const [sourceCols] = await sequelize.query(`
    SELECT column_name, data_type, is_nullable 
    FROM information_schema.columns 
    WHERE table_name = 'cf_sources' 
    ORDER BY ordinal_position;
  `);
  console.log('CF_SOURCES COLUMNS:');
  console.log(JSON.stringify(sourceCols, null, 2));

  await sequelize.close();
}

main().catch(console.error);
