const { Client } = require('pg');
const dns = require('dns');
// Don't set ipv4first - let IPv6 work since Supabase DB is IPv6-only

async function setup() {
  console.log('Resolving host...');
  const addrs = await dns.promises.lookup('db.auvvadchtgnvgynctfwc.supabase.co', { all: true });
  console.log('DNS:', addrs);
  
  const c = new Client({
    host: 'db.auvvadchtgnvgynctfwc.supabase.co',
    port: 5432,
    user: 'postgres',
    password: 'MantuCareerPilot2026',
    database: 'postgres',
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 20000
  });
  
  await c.connect();
  console.log('Connected to Supabase PostgreSQL!');
  
  // Enable extensions
  console.log('\n--- Enabling extensions ---');
  await c.query('CREATE EXTENSION IF NOT EXISTS vector');
  await c.query('CREATE EXTENSION IF NOT EXISTS pg_trgm');
  await c.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
  
  const ext = await c.query("SELECT extname, extversion FROM pg_extension ORDER BY extname");
  console.log('Extensions:', ext.rows);
  
  await c.end();
  console.log('\nDone!');
}

setup().catch(e => { console.error('Error:', e.message, e.code, e.stack); process.exit(1); });
