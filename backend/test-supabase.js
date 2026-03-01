const { Client } = require('pg');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

async function test() {
  const pw = 'CHANGE_THIS_DB_PASSWORD';
  
  const configs = [
    {
      label: 'Session pooler (5432)',
      host: 'aws-0-ap-south-1.pooler.supabase.com',
      port: 5432,
      user: 'postgres.REDACTED_PROJECT_REF',
      password: pw,
      database: 'postgres',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 10000
    },
    {
      label: 'Transaction pooler (6543)',
      host: 'aws-0-ap-south-1.pooler.supabase.com',
      port: 6543,
      user: 'postgres.REDACTED_PROJECT_REF',
      password: pw,
      database: 'postgres',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 10000
    },
    {
      label: 'Direct IPv4 (5432)',
      host: 'db.REDACTED_PROJECT_REF.supabase.co',
      port: 5432,
      user: 'postgres',
      password: pw,
      database: 'postgres',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 10000
    },
    {
      label: 'Direct transaction (6543)',
      host: 'db.REDACTED_PROJECT_REF.supabase.co',
      port: 6543,
      user: 'postgres',
      password: pw,
      database: 'postgres',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 10000
    }
  ];

  for (const cfg of configs) {
    const label = cfg.label;
    delete cfg.label;
    const c = new Client(cfg);
    try {
      await c.connect();
      const r = await c.query('SELECT version()');
      console.log(`[OK] ${label}: CONNECTED!`);
      console.log(`     ${r.rows[0].version.substring(0, 80)}`);
      const ext = await c.query("SELECT extname FROM pg_extension WHERE extname = 'vector'");
      console.log(`     pgvector: ${ext.rows.length > 0 ? 'installed' : 'not installed'}`);
      const tbl = await c.query("SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public'");
      console.log(`     Public tables: ${tbl.rows[0].count}`);
      console.log(`     Connection: host=${cfg.host} port=${cfg.port} user=${cfg.user}`);
      await c.end();
      process.exit(0);
    } catch (e) {
      console.log(`[X]  ${label}: ${e.code || ''} ${(e.message || '').substring(0, 80)}`);
      try { await c.end(); } catch {}
    }
  }
  console.log('\\nAll failed. Project may still be activating after restore.');
}

test();
