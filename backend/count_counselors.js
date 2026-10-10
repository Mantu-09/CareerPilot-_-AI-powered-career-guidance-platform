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
    const res = await client.query('SELECT COUNT(*) FROM "counselor_profiles"');
    console.log('COUNT_COUNSELOR_PROFILES=' + res.rows[0].count);
  } catch (err) {
    console.log('COUNT_COUNSELOR_PROFILES=ERROR: ' + err.message);
  } finally {
    await client.end();
  }
}
run();
