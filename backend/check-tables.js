const { Client } = require('pg');
const c = new Client({
  host: 'db.auvvadchtgnvgynctfwc.supabase.co',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: 'MantuCareerPilot2026',
  ssl: { rejectUnauthorized: false }
});
c.connect().then(async () => {
  const r = await c.query("SELECT count(*) as cnt FROM information_schema.tables WHERE table_schema = 'public'");
  console.log('Total public tables:', r.rows[0].cnt);
  const r2 = await c.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name");
  r2.rows.forEach(r => console.log(' -', r.table_name));
  c.end();
}).catch(e => { console.error(e.message); c.end(); });
