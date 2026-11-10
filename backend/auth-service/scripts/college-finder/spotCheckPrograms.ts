import sequelize from '../../src/config/database';

async function main() {
  const [rows] = await sequelize.query(`
    SELECT c.name as college_name, p.program_name, p.canonical_name, p.degree_level,
           p.intake_current, p.status, p.verified_status, p.flags
    FROM cf_programs p
    JOIN cf_colleges c ON c.id = p.college_id
    WHERE c.name ILIKE '%Bombay%' OR c.name ILIKE '%Delhi%' OR c.name ILIKE '%Tiruchirappalli%'
    ORDER BY c.name, p.program_name
    LIMIT 15;
  `);
  console.log(JSON.stringify(rows, null, 2));

  const [historyRows] = await sequelize.query(`
    SELECT c.name as college_name, h.academic_year, h.intake, h.status, h.method, h.verified_status
    FROM cf_program_intake_history h
    JOIN cf_colleges c ON c.id = h.college_id
    WHERE c.name ILIKE '%Bombay%'
    LIMIT 5;
  `);
  console.log('\nSample history rows:');
  console.log(JSON.stringify(historyRows, null, 2));

  await sequelize.close();
}

main().catch(console.error);
