import sequelize from '../../src/config/database';

async function main() {
  const [rows] = await sequelize.query(`
    SELECT c.name, p.program_name, p.canonical_name, p.degree_level,
           p.intake_current, p.intake_previous, p.status, p.flags, p.aicte_permanent_id
    FROM cf_programs p
    JOIN cf_colleges c ON c.id = p.college_id
    WHERE p.aicte_permanent_id = '1-2869521941';
  `);
  console.log('AICTE programs for MAEER MIT CORER:');
  console.log(JSON.stringify(rows, null, 2));

  const [history] = await sequelize.query(`
    SELECT h.academic_year, h.intake, h.intake_previous, h.status, h.flags, h.method
    FROM cf_program_intake_history h
    JOIN cf_colleges c ON c.id = h.college_id
    WHERE c.name ILIKE '%Railway%'
    ORDER BY h.academic_year DESC;
  `);
  console.log('\nHistory rows:');
  console.log(JSON.stringify(history, null, 2));

  await sequelize.close();
}

main().catch(console.error);
