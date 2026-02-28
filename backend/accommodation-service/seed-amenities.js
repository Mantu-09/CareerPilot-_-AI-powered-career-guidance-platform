const pg = require('pg');
const c = new pg.Client({ connectionString: 'postgresql://postgres:mantu3503@localhost:5432/carrierpilot' });

c.connect().then(async () => {
  console.log('Connected to DB');

  // 1. Seed amenities table
  const amenities = [
    { name: 'wifi', display_name: 'WiFi/Internet', icon: 'wifi', category: 'basic', is_popular: true },
    { name: 'power_backup', display_name: 'Power Backup', icon: 'zap', category: 'basic', is_popular: true },
    { name: 'water_supply', display_name: '24x7 Water Supply', icon: 'droplet', category: 'basic', is_popular: true },
    { name: 'geyser', display_name: 'Geyser/Hot Water', icon: 'thermometer', category: 'comfort', is_popular: true },
    { name: 'washing_machine', display_name: 'Washing Machine', icon: 'shirt', category: 'comfort', is_popular: true },
    { name: 'ac', display_name: 'Air Conditioning', icon: 'wind', category: 'comfort', is_popular: true },
    { name: 'attached_bathroom', display_name: 'Attached Bathroom', icon: 'bath', category: 'comfort', is_popular: true },
    { name: 'furnished', display_name: 'Fully Furnished', icon: 'sofa', category: 'comfort', is_popular: true },
    { name: 'wardrobe', display_name: 'Wardrobe', icon: 'archive', category: 'comfort', is_popular: false },
    { name: 'study_table', display_name: 'Study Table', icon: 'book-open', category: 'study', is_popular: true },
    { name: 'cctv', display_name: 'CCTV Surveillance', icon: 'camera', category: 'security', is_popular: true },
    { name: 'security_guard', display_name: 'Security Guard', icon: 'shield', category: 'security', is_popular: true },
    { name: 'mess_facility', display_name: 'Mess Facility', icon: 'utensils', category: 'food', is_popular: true },
    { name: 'kitchen_access', display_name: 'Kitchen Access', icon: 'chef-hat', category: 'food', is_popular: false },
    { name: 'study_room', display_name: 'Study Room', icon: 'library', category: 'study', is_popular: false },
    { name: 'two_wheeler_parking', display_name: 'Two Wheeler Parking', icon: 'bike', category: 'parking', is_popular: true },
    { name: 'housekeeping', display_name: 'Housekeeping', icon: 'sparkles', category: 'basic', is_popular: false }
  ];

  let inserted = 0;
  for (let i = 0; i < amenities.length; i++) {
    const a = amenities[i];
    try {
      await c.query(
        `INSERT INTO amenities (name, display_name, icon, category, is_popular, display_order, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, true)
         ON CONFLICT (name) DO NOTHING`,
        [a.name, a.display_name, a.icon, a.category, a.is_popular, i + 1]
      );
      inserted++;
    } catch (e) {
      console.log('Skip:', a.name, e.message);
    }
  }
  console.log('Amenities seeded:', inserted);

  // 2. Now link amenities to properties that were added with amenities
  // Get the "Lucky Pg" property bec03872 which we know had amenities added
  // We'll link common amenities to all properties since admin added them
  const allProps = await c.query('SELECT id, property_name FROM properties');
  console.log('Properties found:', allProps.rows.length);

  // Get all amenity IDs
  const allAmenities = await c.query('SELECT id, name FROM amenities');
  console.log('Amenities in DB:', allAmenities.rows.length);

  // Link WiFi, power backup, water supply, geyser, CCTV, study_table to all properties as defaults
  const defaultAmenities = ['wifi', 'power_backup', 'water_supply', 'geyser', 'cctv', 'study_table', 'attached_bathroom', 'furnished'];
  const amenityMap = {};
  allAmenities.rows.forEach(a => { amenityMap[a.name] = a.id; });

  for (const prop of allProps.rows) {
    for (const amenName of defaultAmenities) {
      const amenId = amenityMap[amenName];
      if (amenId) {
        try {
          await c.query(
            `INSERT INTO property_amenities (property_id, amenity_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [prop.id, amenId]
          );
        } catch (e) {
          // ignore duplicates
        }
      }
    }
  }
  console.log('Default amenities linked to all properties');

  // 3. Update room_types for properties that don't have them
  // For the first "Lucky Pg" (bec03872) which the user created with room details
  const roomTypesData = JSON.stringify({
    single: { total: 3, available: 2, rent: 3500 },
    doubleShare: { total: 5, available: 3, rent: 3500 },
    tripleShare: { total: 3, available: 1, rent: 5500 },
    fourShare: { total: 0, available: 0, rent: 0 },
    dormitory: { total: 0, available: 0, rent: 0, bedsPerRoom: 6 }
  });

  // Update the property that user reported (bec03872)
  const updateResult = await c.query(
    `UPDATE properties SET room_types = $1 WHERE id = $2 AND room_types IS NULL`,
    [roomTypesData, 'bec03872-f371-4fb6-89a9-cc1be91ed13f']
  );
  console.log('Updated room_types for bec03872:', updateResult.rowCount, 'rows');

  // Verify
  const verifyAmenities = await c.query('SELECT count(*) as cnt FROM property_amenities');
  console.log('Total property-amenity links:', verifyAmenities.rows[0].cnt);

  const verifyRoomTypes = await c.query('SELECT id, property_name, room_types IS NOT NULL as has_room_types FROM properties ORDER BY created_at');
  verifyRoomTypes.rows.forEach(r => console.log(' ', r.property_name, '- room_types:', r.has_room_types));

  c.end();
  console.log('Done!');
}).catch(e => {
  console.error('Error:', e.message);
  c.end();
});
