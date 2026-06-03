const dotenv = require('dotenv');
const path = require('path');
// ai-service has no own .env — it shares backend/.env
dotenv.config({ path: path.resolve(__dirname, '../../..', '.env') });
const { Pool } = require('pg');


const dbUrl = process.env.DATABASE_URL || '';
const useSSL = dbUrl.includes('supabase.com') || dbUrl.includes('supabase.co') || dbUrl.includes('render.com');
const pool = new Pool({
  connectionString: dbUrl,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
});

async function run() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS shared_roadmaps (
        id           VARCHAR(12)   PRIMARY KEY,
        user_id      UUID          REFERENCES users(id) ON DELETE SET NULL,
        title        VARCHAR(300)  NOT NULL,
        roadmap_data JSONB         NOT NULL,
        view_count   INTEGER       DEFAULT 0,
        created_at   TIMESTAMP     DEFAULT NOW(),
        expires_at   TIMESTAMP     DEFAULT NOW() + INTERVAL '90 days'
      )
    `);
    console.log('Table created (or already exists)');

    await client.query('CREATE INDEX IF NOT EXISTS idx_shared_roadmaps_user ON shared_roadmaps(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_shared_roadmaps_expires ON shared_roadmaps(expires_at)');
    console.log('Indexes created');

    const r = await client.query('SELECT COUNT(id) AS cnt FROM shared_roadmaps');
    console.log('Migration OK — shared_roadmaps ready, rows:', r.rows[0].cnt);
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch(e => { console.error('Migration failed:', e.message); process.exit(1); });
