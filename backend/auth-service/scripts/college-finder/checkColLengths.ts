import sequelize from '../../src/config/database';

async function main() {
  const [cols]: any = await sequelize.query(`
    SELECT column_name, character_maximum_length 
    FROM information_schema.columns 
    WHERE table_name = 'cf_cutoffs' AND data_type = 'character varying'
    ORDER BY column_name;
  `);
  console.log(cols);
  await sequelize.close();
}

main().catch(console.error);
