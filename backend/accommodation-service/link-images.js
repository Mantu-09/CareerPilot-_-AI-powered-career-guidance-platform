const { Sequelize } = require('sequelize');
const { v4: uuid } = require('uuid');
const fs = require('fs');
const path = require('path');

const s = new Sequelize({ dialect: 'sqlite', storage: './data/accommodation.db', logging: false });

(async () => {
  try {
    // Get property ID
    const [props] = await s.query('SELECT id, property_name FROM properties LIMIT 1');
    if (!props.length) { 
      console.log('No property found'); 
      return; 
    }
    
    const propId = props[0].id;
    console.log('Property:', props[0].property_name, '- ID:', propId);
    
    // Check existing images
    const [existingImages] = await s.query('SELECT COUNT(*) as count FROM property_images WHERE property_id = ?', { replacements: [propId] });
    console.log('Existing images in DB:', existingImages[0].count);
    
    // Get list of uploaded images
    const uploadsDir = path.join(__dirname, 'uploads/properties');
    
    if (!fs.existsSync(uploadsDir)) {
      console.log('Uploads directory not found');
      return;
    }
    
    const files = fs.readdirSync(uploadsDir).filter(f => f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.jpeg'));
    
    console.log('Found', files.length, 'images in uploads folder');
    
    if (existingImages[0].count > 0) {
      console.log('Deleting existing image records...');
      await s.query('DELETE FROM property_images WHERE property_id = ?', { replacements: [propId] });
    }
    
    // Insert images into database
    for (let i = 0; i < files.length && i < 8; i++) {
      const imgId = uuid();
      const imgUrl = '/uploads/properties/' + files[i];
      
      await s.query(
        `INSERT INTO property_images (id, property_id, image_url, thumbnail_url, image_type, caption, is_primary, display_order, created_at, uploaded_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
        { replacements: [imgId, propId, imgUrl, imgUrl, 'room', 'Property image ' + (i+1), i === 0 ? 1 : 0, i+1] }
      );
      console.log('Added image:', imgUrl);
    }
    
    // Verify
    const [newImages] = await s.query('SELECT COUNT(*) as count FROM property_images WHERE property_id = ?', { replacements: [propId] });
    console.log('Total images now in DB:', newImages[0].count);
    
    console.log('\nDone! Refresh the page to see images.');
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await s.close();
  }
})();
