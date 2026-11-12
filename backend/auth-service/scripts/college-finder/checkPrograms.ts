import sequelize from '../../src/config/database';

async function main() {
  const [progs]: any = await sequelize.query(`
    SELECT count(*) as cnt FROM cf_programs;
  `);
  console.log('Programs count:', progs);

  const [samples]: any = await sequelize.query(`
    SELECT id, college_id, program_name FROM cf_programs LIMIT 10;
  `);
  console.log('Programs sample:', samples);

  await sequelize.close();
}

main().catch(console.error);
