// Script to fix property_amenities table schema and add amenities
require('dotenv').config();

const { Sequelize, QueryTypes } = require('sequelize');
const path = require('path');

// Setup Sequelize for SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'data', 'accommodation.db'),
  logging: console.log
});

async function main() {
  const propertyId = '5dc43eae-0014-4ace-b901-a919c4feb579';
  
  try {
    console.log('===== Fixing property_amenities table schema =====\n');
    
    // Get current data
    const currentData = await sequelize.query(
      'SELECT * FROM property_amenities',
      { type: QueryTypes.SELECT }
    );
    console.log('Current data:', currentData);

    // Drop the existing table
    console.log('\nDropping existing property_amenities table...');
    await sequelize.query('DROP TABLE IF EXISTS property_amenities');

    // Recreate with correct schema (composite primary key)
    console.log('Creating property_amenities table with correct schema...');
    await sequelize.query(`
      CREATE TABLE property_amenities (
        property_id TEXT NOT NULL,
        amenity_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (property_id, amenity_id),
        FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
        FOREIGN KEY (amenity_id) REFERENCES amenities(id) ON DELETE CASCADE
      )
    `);
    console.log('Table created successfully!\n');

    // Now add amenities
    const amenityNames = ['wifi', 'power_backup', 'water_supply', 'geyser', 'attached_bathroom', 'wardrobe', 'study_table', 'cctv', 'two_wheeler_parking'];
    
    // Get amenity IDs
    const amenities = await sequelize.query(
      `SELECT id, name FROM amenities WHERE name IN (${amenityNames.map(n => `'${n}'`).join(', ')})`,
      { type: QueryTypes.SELECT }
    );
    console.log('Found amenities:', amenities);

    // Insert amenities for the property
    for (const amenity of amenities) {
      await sequelize.query(
        'INSERT INTO property_amenities (property_id, amenity_id) VALUES (?, ?)',
        { replacements: [propertyId, amenity.id], type: QueryTypes.INSERT }
      );
      console.log(`Added amenity: ${amenity.name} (id: ${amenity.id})`);
    }

    // Verify
    const final = await sequelize.query(
      `SELECT pa.*, a.name, a.display_name 
       FROM property_amenities pa 
       JOIN amenities a ON pa.amenity_id = a.id 
       WHERE pa.property_id = ?`,
      { replacements: [propertyId], type: QueryTypes.SELECT }
    );
    console.log('\n===== Final result =====');
    console.log('Total amenities for property:', final.length);
    console.log('Amenities:', final.map(a => a.display_name));

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

main();
