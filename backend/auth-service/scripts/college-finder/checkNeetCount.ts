import sequelize from '../../src/config/database';

async function main() {
  const [rows]: any = await sequelize.query(`
    SELECT count(*) as total, count(distinct college_id) as colleges 
    FROM cf_cutoffs 
    WHERE exam_code = 'NEET-UG';
  `);
  console.log('NEET cutoffs in DB:', rows);
  await sequelize.close();
}

main().catch(console.error);
