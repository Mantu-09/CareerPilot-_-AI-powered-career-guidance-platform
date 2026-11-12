import { sequelize } from '../../src/config/database';

async function run() {
  const [colleges]: any = await sequelize.query(`
    SELECT DISTINCT c.id, c.name, ic.name_in_source
    FROM cf_colleges c
    JOIN cf_institute_codes ic ON ic.college_id = c.id
    WHERE ic.scheme = 'JOSAA' AND (
      ic.name_in_source ILIKE '%bombay%' OR
      ic.name_in_source ILIKE '%delhi%' OR
      ic.name_in_source ILIKE '%tiruchirappalli%'
    );
  `);
  console.log('Matched colleges:', colleges);

  const query = `
    SELECT 
      c.name as college_name,
      ic.name_in_source,
      co.program_name_raw,
      co.quota,
      co.seat_category,
      co.gender_pool,
      co.opening_rank,
      co.closing_rank,
      co.rank_basis,
      co.round,
      co.year,
      co.verified_status
    FROM cf_cutoffs co
    JOIN cf_colleges c ON c.id = co.college_id
    JOIN cf_institute_codes ic ON ic.college_id = c.id AND ic.scheme = 'JOSAA'
    WHERE co.year = 2026 AND co.round = '5'
      AND (
        ic.name_in_source ILIKE '%bombay%'
        OR ic.name_in_source ILIKE '%indian institute  of technology delhi%'
        OR ic.name_in_source ILIKE '%indian institute of technology delhi%'
        OR ic.name_in_source ILIKE '%tiruchirappalli%'
      )
      AND co.program_name_raw ILIKE '%Computer Science and Engineering (4 Years%'
    ORDER BY ic.name_in_source, co.quota, co.seat_category, co.gender_pool;
  `;

  const [rows]: any = await sequelize.query(query);
  console.log(`Found ${rows.length} rows for 4-year CSE in 2026 Round 5:`);
  console.log(JSON.stringify(rows, null, 2));

  await sequelize.close();
}

run().catch(console.error);
