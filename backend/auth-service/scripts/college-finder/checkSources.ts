import sequelize from '../../src/config/database';

async function check() {
  const [sources]: any = await sequelize.query(`
    SELECT id, source_name, source_url, document_type, academic_year, file_checksum 
    FROM cf_sources 
    WHERE source_name ILIKE '%mcc%' OR source_name ILIKE '%neet%';
  `);
  console.log('Matching sources in cf_sources:', JSON.stringify(sources, null, 2));
  await sequelize.close();
}

check().catch(console.error);
