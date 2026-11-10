import sequelize from '../../src/config/database';

async function main() {
  const [cutoffs]: any = await sequelize.query(`
    SELECT year, round, exam, exam_code, count(*) as cnt
    FROM cf_cutoffs
    GROUP BY year, round, exam, exam_code;
  `);
  console.log('All cutoffs by exam and year:', cutoffs);

  const [sources]: any = await sequelize.query(`
    SELECT id, source_name, academic_year, file_checksum, updated_at
    FROM cf_sources
    WHERE id = '3a5c4017-0e83-4a2b-809f-83547c9f838b';
  `);
  console.log('MCC Source:', sources);

  await sequelize.close();
}

main().catch(console.error);
