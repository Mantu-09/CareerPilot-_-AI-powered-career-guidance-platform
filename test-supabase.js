const { Client } = require('pg');

const c = new Client({
  host: 'db.auvvadchtgnvgynctfwc.supabase.co',
  port: 5432,
  user: 'postgres',
  password: 'Mantu@CareerPilot2026$$',
  database: 'postgres',
  ssl: { rejectUnauthorized: false }
});

c.connect()
  .then(() => c.query('SELECT version()'))
  .then(r => {
    console.log('CONNECTED:', r.rows[0].version);
    return c.query("SELECT extname FROM pg_extension WHERE extname = 'vector'");
  })
  .then(r => {
    console.log('pgvector installed:', r.rows.length > 0);
    return c.query("SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public'");
  })
  .then(r => {
    console.log('Public tables:', r.rows[0].count);
    c.end();
  })
  .catch(e => {
    console.error('FAILED:', e.message);
    c.end();
  });
