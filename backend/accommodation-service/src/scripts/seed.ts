import { sequelize } from '../config/database';
import { PropertyOwner, Property, Room, Amenity, PropertyAmenity, PropertyImage } from '../models';

const sampleAmenities = [
  { name: 'wifi', display_name: 'WiFi/Internet', icon: 'wifi', category: 'basic', is_popular: true, display_order: 1 },
  { name: 'power_backup', display_name: 'Power Backup', icon: 'zap', category: 'basic', is_popular: true, display_order: 2 },
  { name: 'water_supply', display_name: '24x7 Water Supply', icon: 'droplet', category: 'basic', is_popular: true, display_order: 3 },
  { name: 'geyser', display_name: 'Geyser/Hot Water', icon: 'thermometer', category: 'basic', is_popular: true, display_order: 4 },
  { name: 'washing_machine', display_name: 'Washing Machine', icon: 'shirt', category: 'basic', is_popular: false, display_order: 5 },
  { name: 'ac', display_name: 'Air Conditioning', icon: 'snowflake', category: 'comfort', is_popular: true, display_order: 10 },
  { name: 'attached_bathroom', display_name: 'Attached Bathroom', icon: 'bath', category: 'comfort', is_popular: true, display_order: 13 },
  { name: 'furnished', display_name: 'Fully Furnished', icon: 'sofa', category: 'comfort', is_popular: true, display_order: 15 },
  { name: 'wardrobe', display_name: 'Wardrobe', icon: 'archive', category: 'comfort', is_popular: true, display_order: 16 },
  { name: 'study_table', display_name: 'Study Table', icon: 'square', category: 'comfort', is_popular: true, display_order: 17 },
  { name: 'cctv', display_name: 'CCTV Surveillance', icon: 'camera', category: 'security', is_popular: true, display_order: 19 },
  { name: 'security_guard', display_name: 'Security Guard', icon: 'shield', category: 'security', is_popular: true, display_order: 20 },
  { name: 'mess_facility', display_name: 'Mess Facility', icon: 'utensils', category: 'food', is_popular: true, display_order: 28 },
  { name: 'kitchen_access', display_name: 'Kitchen Access', icon: 'chef-hat', category: 'food', is_popular: true, display_order: 27 },
  { name: 'study_room', display_name: 'Study Room', icon: 'book', category: 'study', is_popular: true, display_order: 30 },
  { name: 'two_wheeler_parking', display_name: 'Two Wheeler Parking', icon: 'bike', category: 'parking', is_popular: true, display_order: 39 },
  { name: 'housekeeping', display_name: 'Housekeeping', icon: 'sparkles', category: 'other', is_popular: true, display_order: 43 },
];

const sampleOwners = [
  {
    owner_name: 'Rajesh Kumar',
    owner_type: 'individual',
    phone: '9876543210',
    email: 'rajesh.kumar@example.com',
    whatsapp_number: '9876543210',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110001',
    is_verified: true,
    verification_status: 'verified',
    rating: 4.5,
    total_reviews: 45,
    bio: 'Running quality PGs in Delhi NCR for 10+ years. We believe in providing home-like accommodation to students.',
    languages: JSON.stringify(['Hindi', 'English'])
  },
  {
    owner_name: 'Priya Sharma',
    owner_type: 'individual',
    phone: '9876543211',
    email: 'priya.sharma@example.com',
    whatsapp_number: '9876543211',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560001',
    is_verified: true,
    verification_status: 'verified',
    rating: 4.7,
    total_reviews: 89,
    bio: 'Premium PG accommodation for working professionals and students near major tech parks.',
    languages: JSON.stringify(['English', 'Hindi', 'Kannada'])
  },
  {
    owner_name: 'Student Homes Pvt Ltd',
    owner_type: 'company',
    company_name: 'Student Homes Pvt Ltd',
    phone: '9876543212',
    email: 'contact@studenthomes.com',
    whatsapp_number: '9876543212',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    is_verified: true,
    verification_status: 'verified',
    rating: 4.3,
    total_reviews: 156,
    bio: 'India\'s leading student accommodation chain with 50+ properties across major cities.',
    languages: JSON.stringify(['English', 'Hindi', 'Marathi'])
  }
];

const sampleProperties = [
  {
    property_name: 'Green Valley PG for Boys',
    property_type: 'pg',
    gender_preference: 'male',
    description: 'A premium PG accommodation located in the heart of South Delhi. Walking distance from Delhi University and metro station. We provide homely food and all modern amenities.',
    highlights: JSON.stringify(['Near DU North Campus', 'Home-cooked food', 'AC rooms available', '24x7 security']),
    address_line1: '23, Vijay Nagar',
    landmark: 'Near GTB Nagar Metro',
    locality: 'Vijay Nagar',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110009',
    latitude: 28.6965,
    longitude: 77.2065,
    nearby_colleges: JSON.stringify([{ name: 'Delhi University', distance_km: 1.5 }, { name: 'SRCC', distance_km: 2 }]),
    nearby_metro: 'GTB Nagar Metro',
    metro_distance_km: 0.5,
    min_rent: 8000,
    max_rent: 15000,
    security_deposit: 16000,
    security_deposit_months: 2,
    maintenance_charges: 500,
    electricity_charges: 'extra',
    total_rooms: 15,
    available_rooms: 5,
    total_beds: 40,
    available_beds: 12,
    total_floors: 3,
    gate_closing_time: '22:30',
    visitor_allowed: true,
    visitor_timing: '10 AM - 8 PM',
    food_available: true,
    food_type: 'veg',
    meals_provided: JSON.stringify({ breakfast: true, lunch: false, dinner: true }),
    food_charges: 4000,
    status: 'active',
    is_featured: true,
    is_verified: true,
    views_count: 1250,
    inquiries_count: 45
  },
  {
    property_name: 'Lakshmi Girls Hostel',
    property_type: 'hostel',
    gender_preference: 'female',
    description: 'Safe and secure girls hostel near Koramangala. Best for IT professionals and students. CCTV monitored premises with female security staff.',
    highlights: JSON.stringify(['Women-only', 'Near Tech Parks', 'Metro connectivity', 'Rooftop garden']),
    address_line1: '156, 5th Block',
    landmark: 'Near Forum Mall',
    locality: 'Koramangala',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560095',
    latitude: 12.9352,
    longitude: 77.6245,
    nearby_metro: 'HSR Layout Metro',
    metro_distance_km: 1.2,
    min_rent: 10000,
    max_rent: 18000,
    security_deposit: 20000,
    security_deposit_months: 2,
    maintenance_charges: 1000,
    electricity_charges: 'included',
    total_rooms: 25,
    available_rooms: 8,
    total_beds: 60,
    available_beds: 15,
    total_floors: 4,
    gate_closing_time: '22:00',
    visitor_allowed: true,
    visitor_timing: '10 AM - 6 PM (Common area only)',
    opposite_gender_allowed: false,
    food_available: true,
    food_type: 'both',
    meals_provided: JSON.stringify({ breakfast: true, lunch: true, dinner: true }),
    food_charges: 5000,
    status: 'active',
    is_featured: true,
    is_verified: true,
    views_count: 2100,
    inquiries_count: 78
  },
  {
    property_name: 'Metro Living Colive',
    property_type: 'pg',
    gender_preference: 'coed',
    description: 'Modern co-living space with premium amenities. Perfect for young professionals. Fully furnished rooms with high-speed internet and community events.',
    highlights: JSON.stringify(['Co-living', 'Community events', 'Gym included', 'Coworking space']),
    address_line1: 'Tower 2, Phoenix Complex',
    landmark: 'Near Lower Parel Station',
    locality: 'Lower Parel',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400013',
    latitude: 18.9963,
    longitude: 72.8305,
    nearby_railway: 'Lower Parel Station',
    railway_distance_km: 0.3,
    min_rent: 15000,
    max_rent: 28000,
    security_deposit: 30000,
    security_deposit_months: 2,
    maintenance_charges: 2000,
    electricity_charges: 'included',
    water_charges: 'included',
    total_rooms: 50,
    available_rooms: 12,
    total_beds: 100,
    available_beds: 25,
    total_floors: 10,
    visitor_allowed: true,
    visitor_timing: '24x7 for registered guests',
    opposite_gender_allowed: true,
    food_available: false,
    status: 'active',
    is_featured: true,
    is_verified: true,
    views_count: 3500,
    inquiries_count: 120
  },
  {
    property_name: 'IIT Kota Boys PG',
    property_type: 'pg',
    gender_preference: 'male',
    description: 'Specially designed for JEE/NEET aspirants. Quiet study environment with dedicated study rooms. Near all major coaching institutes.',
    highlights: JSON.stringify(['Near coaching centers', 'Study room 24x7', 'Quiet hours enforced', 'Tiffin service']),
    address_line1: '45, Talwandi',
    landmark: 'Near Allen Career Institute',
    locality: 'Talwandi',
    city: 'Kota',
    state: 'Rajasthan',
    pincode: '324005',
    latitude: 25.1805,
    longitude: 75.8648,
    nearby_colleges: JSON.stringify([{ name: 'Allen Career Institute', distance_km: 0.5 }, { name: 'Resonance', distance_km: 1 }]),
    min_rent: 6000,
    max_rent: 12000,
    security_deposit: 10000,
    security_deposit_months: 2,
    maintenance_charges: 300,
    electricity_charges: 'extra',
    total_rooms: 30,
    available_rooms: 10,
    total_beds: 80,
    available_beds: 25,
    total_floors: 4,
    gate_closing_time: '21:00',
    visitor_allowed: false,
    food_available: true,
    food_type: 'veg',
    meals_provided: JSON.stringify({ breakfast: true, lunch: true, dinner: true }),
    food_charges: 3500,
    status: 'active',
    is_featured: false,
    is_verified: true,
    views_count: 890,
    inquiries_count: 35
  },
  {
    property_name: 'Sunshine Ladies PG',
    property_type: 'pg',
    gender_preference: 'female',
    description: 'Comfortable and affordable PG for working women and students. Near Hinjewadi IT Park. Safe neighborhood with good transport connectivity.',
    highlights: JSON.stringify(['Near IT Park', 'Working women friendly', 'Shuttle service', 'Terrace garden']),
    address_line1: '78, Phase 1',
    landmark: 'Near Infosys Gate',
    locality: 'Hinjewadi',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411057',
    latitude: 18.5912,
    longitude: 73.7380,
    min_rent: 7000,
    max_rent: 14000,
    security_deposit: 14000,
    security_deposit_months: 2,
    maintenance_charges: 500,
    electricity_charges: 'extra',
    total_rooms: 20,
    available_rooms: 6,
    total_beds: 45,
    available_beds: 10,
    total_floors: 3,
    gate_closing_time: '22:00',
    visitor_allowed: true,
    visitor_timing: '10 AM - 7 PM',
    opposite_gender_allowed: false,
    food_available: true,
    food_type: 'veg',
    meals_provided: JSON.stringify({ breakfast: true, lunch: false, dinner: true }),
    food_charges: 3500,
    status: 'active',
    is_featured: false,
    is_verified: true,
    views_count: 650,
    inquiries_count: 28
  }
];

const sampleRooms = [
  // Rooms for first property
  { room_type: 'single', total_beds: 1, available_beds: 1, rent_per_bed: 15000, is_attached_bathroom: true, is_ac: true, is_furnished: true },
  { room_type: 'sharing_2', total_beds: 2, available_beds: 1, rent_per_bed: 10000, is_attached_bathroom: true, is_ac: false, is_furnished: true },
  { room_type: 'sharing_3', total_beds: 3, available_beds: 2, rent_per_bed: 8000, is_attached_bathroom: false, is_ac: false, is_furnished: true },
  // Rooms for second property
  { room_type: 'single', total_beds: 1, available_beds: 1, rent_per_bed: 18000, is_attached_bathroom: true, is_ac: true, is_furnished: true },
  { room_type: 'sharing_2', total_beds: 2, available_beds: 2, rent_per_bed: 12000, is_attached_bathroom: true, is_ac: true, is_furnished: true },
  { room_type: 'sharing_3', total_beds: 3, available_beds: 1, rent_per_bed: 10000, is_attached_bathroom: true, is_ac: false, is_furnished: true },
];

const sampleImages = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800',
  'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800'
];

async function seed() {
  try {
    console.log('🌱 Starting database seed...');
    
    // Connect to database
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Sync models
    await sequelize.sync({ alter: true });
    console.log('✅ Models synchronized');

    // Seed amenities
    console.log('📦 Seeding amenities...');
    for (const amenity of sampleAmenities) {
      await Amenity.findOrCreate({
        where: { name: amenity.name },
        defaults: amenity as any
      });
    }
    console.log(`✅ ${sampleAmenities.length} amenities seeded`);

    // Seed owners
    console.log('👤 Seeding property owners...');
    const createdOwners = [];
    for (const owner of sampleOwners) {
      const [created] = await PropertyOwner.findOrCreate({
        where: { email: owner.email },
        defaults: owner as any
      });
      createdOwners.push(created);
    }
    console.log(`✅ ${createdOwners.length} owners seeded`);

    // Seed properties
    console.log('🏠 Seeding properties...');
    const createdProperties = [];
    for (let i = 0; i < sampleProperties.length; i++) {
      const ownerIndex = i % createdOwners.length;
      const [property] = await Property.findOrCreate({
        where: { property_name: sampleProperties[i].property_name },
        defaults: {
          ...sampleProperties[i],
          owner_id: createdOwners[ownerIndex].id
        } as any
      });
      createdProperties.push(property);

      // Add amenities to property
      const amenities = await Amenity.findAll({ limit: 10 });
      await (property as any).setAmenities(amenities);

      // Add images
      for (let j = 0; j < 3; j++) {
        await PropertyImage.findOrCreate({
          where: { 
            property_id: property.id,
            image_url: sampleImages[(i + j) % sampleImages.length]
          },
          defaults: {
            property_id: property.id,
            image_url: sampleImages[(i + j) % sampleImages.length],
            image_type: j === 0 ? 'exterior' : 'room',
            is_primary: j === 0,
            display_order: j
          }
        });
      }
    }
    console.log(`✅ ${createdProperties.length} properties seeded`);

    // Seed rooms for first two properties
    console.log('🛏️ Seeding rooms...');
    let roomCount = 0;
    for (let i = 0; i < 2 && i < createdProperties.length; i++) {
      const roomsForProperty = sampleRooms.slice(i * 3, (i + 1) * 3);
      for (let j = 0; j < roomsForProperty.length; j++) {
        await Room.findOrCreate({
          where: { 
            property_id: createdProperties[i].id,
            room_number: `${i + 1}0${j + 1}`
          },
          defaults: {
            ...roomsForProperty[j],
            property_id: createdProperties[i].id,
            room_number: `${i + 1}0${j + 1}`,
            room_name: `Room ${i + 1}0${j + 1}`,
            floor_number: j + 1
          } as any
        });
        roomCount++;
      }
    }
    console.log(`✅ ${roomCount} rooms seeded`);

    console.log('');
    console.log('🎉 Database seeding completed successfully!');
    console.log('');
    console.log('Summary:');
    console.log(`  - Amenities: ${sampleAmenities.length}`);
    console.log(`  - Owners: ${createdOwners.length}`);
    console.log(`  - Properties: ${createdProperties.length}`);
    console.log(`  - Rooms: ${roomCount}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
