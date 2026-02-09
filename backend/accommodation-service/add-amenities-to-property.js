// Script to add amenities to a property
require('dotenv').config();

const { Sequelize, DataTypes, Op } = require('sequelize');
const path = require('path');

// Setup Sequelize for SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'data', 'accommodation.db'),
  logging: console.log
});

// Define models minimally
const Property = sequelize.define('Property', {
  id: { type: DataTypes.UUID, primaryKey: true },
  property_name: DataTypes.STRING
}, { tableName: 'properties', timestamps: false });

const Amenity = sequelize.define('Amenity', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: DataTypes.STRING,
  display_name: DataTypes.STRING
}, { tableName: 'amenities', timestamps: false });

// Many-to-many through PropertyAmenity
const PropertyAmenity = sequelize.define('PropertyAmenity', {
  property_id: {
    type: DataTypes.UUID,
    primaryKey: true
  },
  amenity_id: {
    type: DataTypes.INTEGER,
    primaryKey: true
  }
}, { tableName: 'property_amenities', timestamps: false });

// Setup association
Property.belongsToMany(Amenity, { through: PropertyAmenity, foreignKey: 'property_id', otherKey: 'amenity_id', as: 'amenities' });
Amenity.belongsToMany(Property, { through: PropertyAmenity, foreignKey: 'amenity_id', otherKey: 'property_id', as: 'properties' });

async function main() {
  const propertyId = '5dc43eae-0014-4ace-b901-a919c4feb579';
  
  try {
    // Find property
    const property = await Property.findByPk(propertyId);
    if (!property) {
      console.log('Property not found!');
      return;
    }
    console.log('Found property:', property.property_name);

    // Get amenities to add
    const amenityNames = ['wifi', 'power_backup', 'water_supply', 'geyser', 'attached_bathroom', 'wardrobe', 'study_table', 'cctv', 'two_wheeler_parking'];
    const amenities = await Amenity.findAll({
      where: { name: { [Op.in]: amenityNames } }
    });
    console.log('Found amenities:', amenities.map(a => a.name));

    // Clear existing amenities for this property
    await PropertyAmenity.destroy({ where: { property_id: propertyId } });
    console.log('Cleared existing amenities');

    // Add new amenities
    for (const amenity of amenities) {
      await PropertyAmenity.create({
        property_id: propertyId,
        amenity_id: amenity.id
      });
      console.log('Added amenity:', amenity.name, 'with id:', amenity.id);
    }

    // Verify
    const count = await PropertyAmenity.count({ where: { property_id: propertyId } });
    console.log('Total amenities for property:', count);

    // List all
    const all = await PropertyAmenity.findAll({ where: { property_id: propertyId } });
    console.log('Property amenities:', all.map(pa => ({ property_id: pa.property_id, amenity_id: pa.amenity_id })));

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

main();
