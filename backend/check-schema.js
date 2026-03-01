const { Client } = require('pg');
const c = new Client({
  host: 'db.auvvadchtgnvgynctfwc.supabase.co', port: 5432,
  database: 'postgres', user: 'postgres', password: 'MantuCareerPilot2026',
  ssl: { rejectUnauthorized: false }
});
c.connect().then(async () => {
  const r = await c.query("SELECT column_name, data_type, udt_name FROM information_schema.columns WHERE table_name='content_embeddings' ORDER BY ordinal_position");
  console.log('=== content_embeddings columns ===');
  r.rows.forEach(x => console.log(` ${x.column_name} (${x.data_type} / ${x.udt_name})`));
  await c.end();
});
