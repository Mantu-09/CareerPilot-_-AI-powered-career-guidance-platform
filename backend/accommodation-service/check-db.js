const { Sequelize } = require('sequelize');
const path = require('path');

// Also check node_modules copy
const dbPath1 = path.join(__dirname, 'data', 'accommodation.db');
const dbPath2 = 'D:\\MSM ORganization\\CarrierPilot\\backend\\node_modules\\accommodation-service\\data\\accommodation.db';

async function checkOneDb(dbPath, label) {
  console.log(`\n=== ${label} ===`);
  console.log('Path:', dbPath);
  
  const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: false
  });

  try {
    await sequelize.authenticate();
    console.log('Connected');
    
    // Get all tables
    const [tables] = await sequelize.query(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    );
    
    console.log('Tables:');
    for (const table of tables) {
      const [count] = await sequelize.query(
        `SELECT COUNT(*) as count FROM "${table.name}"`
      );
      console.log(`  ${table.name}: ${count[0].count} rows`);
    }
    
    // Check for properties specifically
    try {
      const [properties] = await sequelize.query('SELECT id, property_name, city, status FROM properties LIMIT 5');
      if (properties.length > 0) {
        console.log('Sample properties:');
        properties.forEach(p => console.log(`  - ${p.property_name} (${p.city}) - ${p.status}`));
      }
    } catch (e) {}
    
    // Check property_owners
    try {
      const [owners] = await sequelize.query('SELECT id, owner_name, phone FROM property_owners LIMIT 5');
      if (owners.length > 0) {
        console.log('Property owners:');
        owners.forEach(o => console.log(`  - ${o.owner_name} (${o.phone})`));
      }
    } catch (e) {}
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

async function main() {
  await checkOneDb(dbPath1, 'Main Database');
  await checkOneDb(dbPath2, 'Node Modules Copy');
}

main();
