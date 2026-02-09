const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'postgres',
  host: 'localhost',
  port: 5432,
  database: 'carrierpilot',
  username: 'postgres',
  password: 'mantu3503',
  logging: false
});

async function checkPostgres() {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL');
    
    // List all tables
    const [tables] = await sequelize.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
    );
    console.log('Tables in PostgreSQL:', tables.map(t => t.table_name));
    
    // Try to check properties count
    try {
      const [result] = await sequelize.query(
        "SELECT COUNT(*) as count FROM properties"
      );
      console.log('Properties in PostgreSQL:', result[0].count);
    } catch (e) {
      console.log('Properties table does not exist');
    }
    
  } catch (error) {
    console.error('Error connecting to PostgreSQL:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkPostgres();
