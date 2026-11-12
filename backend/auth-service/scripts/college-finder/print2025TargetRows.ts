import { sequelize } from '../../src/config/database';

async function printSpotCheck(round: string) {
  const query = `
    SELECT 
      c.name as college_name,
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
    WHERE co.year = 2025 AND co.round = :round
      AND co.program_name_raw = 'Computer Science and Engineering (4 Years, Bachelor of Technology)'
      AND (
        (ic.name_in_source ILIKE '%bombay%' AND co.seat_category IN ('OPEN', 'EWS', 'OBC-NCL'))
        OR (ic.name_in_source ILIKE '%delhi%' AND c.name ILIKE '%Indian Institute of Technology%' AND co.seat_category IN ('OPEN', 'OBC-NCL'))
        OR (ic.name_in_source ILIKE '%tiruchirappalli%' AND c.name ILIKE '%National Institute of Technology%' AND co.seat_category = 'OPEN')
      )
    ORDER BY c.name, co.quota, co.seat_category, co.gender_pool;
  `;

  const [rows]: any = await sequelize.query(query, { replacements: { round } });
  console.log(`\nJoSAA 2025 Round ${round} Targeted CSE Rows:`);
  console.table(
    rows.map((r: any) => ({
      Institute: r.college_name,
      Quota: r.quota,
      Category: r.seat_category,
      Gender: r.gender_pool,
      'Opening Rank': r.opening_rank,
      'Closing Rank': r.closing_rank,
      'Rank Basis': r.rank_basis,
      Status: r.verified_status,
    }))
  );
}

async function main() {
  await printSpotCheck('5');
  await printSpotCheck('6');
  await sequelize.close();
}

main().catch(console.error);
