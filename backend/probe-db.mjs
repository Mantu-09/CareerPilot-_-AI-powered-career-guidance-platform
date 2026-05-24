import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(process.cwd(), '.env') });

const sequelize = new Sequelize(
  process.env.DB_NAME || 'postgres',
  process.env.DB_USER, process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST, port: parseInt(process.env.DB_PORT || '5432'),
    dialect: 'postgres', logging: false,
    dialectOptions: { ssl: { rejectUnauthorized: false } }
  }
);

async function probe() {
  await sequelize.authenticate();
  console.log('DB ✅\n');

  // Columns in paper_questions
  const [pqCols] = await sequelize.query(`
    SELECT column_name FROM information_schema.columns WHERE table_name = 'paper_questions' ORDER BY ordinal_position
  `);
  console.log('paper_questions columns:', pqCols.map(c => c.column_name).join(', '));

  // Paper counts using actual column name
  const [qCounts] = await sequelize.query(`
    SELECT p.title, COUNT(pq.id) as qcount
    FROM papers p
    LEFT JOIN paper_questions pq ON p.id = pq."paperId"
    GROUP BY p.id, p.title ORDER BY qcount DESC
  `).catch(async () => {
    // fallback with snake_case
    return sequelize.query(`
      SELECT p.title, COUNT(pq.id) as qcount
      FROM papers p
      LEFT JOIN paper_questions pq ON p.id = pq.paper_id
      GROUP BY p.id, p.title ORDER BY qcount DESC
    `);
  });
  console.log('\nPaper question counts:');
  qCounts.forEach(r => console.log(`  [${r.qcount}q] ${r.title}`));

  // Totals
  const [[total]] = await sequelize.query(`SELECT COUNT(*) as n FROM papers`);
  const [[qtotal]] = await sequelize.query(`SELECT COUNT(*) as n FROM paper_questions`);
  const [[atotal]] = await sequelize.query(`SELECT COUNT(*) as n FROM exam_attempts`);
  const [[rqtotal]] = await sequelize.query(`SELECT COUNT(*) as n FROM paper_requests`).catch(() => [[{n:0}]]);
  
  console.log(`\nTotals: papers=${total.n}, questions=${qtotal.n}, attempts=${atotal.n}, requests=${rqtotal.n}`);
  
  // Papers table columns check
  const [paperCols] = await sequelize.query(`
    SELECT column_name FROM information_schema.columns WHERE table_name = 'papers' ORDER BY ordinal_position
  `);
  const hasDigitalExam = paperCols.some(c => c.column_name.includes('digital'));
  const hasDurationMinutes = paperCols.some(c => c.column_name.includes('duration_minutes'));
  console.log(`\npapers.has_digital_exam exists: ${hasDigitalExam}`);
  console.log(`papers.duration_minutes exists: ${hasDurationMinutes}`);
  
  await sequelize.close();
}

probe().catch(e => console.error('Error:', e.message));
