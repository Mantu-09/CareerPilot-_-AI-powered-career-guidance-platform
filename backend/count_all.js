const { Client } = require('pg');
const client = new Client({
  host: 'aws-1-ap-south-1.pooler.supabase.com',
  port: 6543,
  database: 'postgres',
  user: 'postgres.auvvadchtgnvgynctfwc',
  password: 'MantuCareerPilot2026',
  ssl: { rejectUnauthorized: false }
});
async function run() {
  try {
    await client.connect();
    const tables = ['colleges', 'papers', 'notes', 'mentors', 'teachers'];
    for (const table of tables) {
      try {
        const res = await client.query('SELECT COUNT(*) FROM "' + table + '"');
        console.log('COUNT_' + table.toUpperCase() + '=' + res.rows[0].count);
      } catch (err) {
        console.log('COUNT_' + table.toUpperCase() + '=ERROR: ' + err.message);
      }
    }
  } catch (err) {
    console.error('DB_CONNECT_ERROR:', err.message);
  } finally {
    await client.end();
  }
}
run();
