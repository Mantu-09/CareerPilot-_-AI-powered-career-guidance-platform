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
    for (const table of ['jobs', 'accommodations', 'properties', 'pgs']) {
        try {
            const res = await client.query('SELECT COUNT(*) FROM "' + table + '"');
            console.log('COUNT_' + table.toUpperCase() + '=' + res.rows[0].count);
        } catch(e) {}
    }
  } catch (err) {} finally {
    await client.end();
  }
}
run();
