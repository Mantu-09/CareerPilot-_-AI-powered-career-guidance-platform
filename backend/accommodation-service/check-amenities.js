const Database = require('better-sqlite3');
const db = new Database('./data/accommodation.db');
console.log('property_amenities table:');
const rows = db.prepare('SELECT * FROM property_amenities').all();
console.log(rows);
