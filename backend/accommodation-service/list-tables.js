const { Sequelize } = require('sequelize');

const seq = new Sequelize('carrierpilot', 'postgres', 'mantu3503', {
  host: 'localhost',
  dialect: 'postgres',
  logging: false
});

async function main() {
  try {
    await seq.authenticate();
    console.log('Connected to PostgreSQL');
    
    const [tables] = await seq.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`
    );
    console.log('Tables in database (' + tables.length + '):');
    tables.forEach(t => console.log('  -', t.tablename));
    
    if (tables.length === 0) {
      console.log('No tables found in the public schema');
    }
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await seq.close();
  }
}

main();
