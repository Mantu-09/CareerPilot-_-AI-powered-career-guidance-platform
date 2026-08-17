import { Sequelize, Options } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';

// Load env from backend root
dotenv.config({ path: path.join(__dirname, '../../../.env') });
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const useSQLite = process.env.USE_SQLITE === 'true'; // Set USE_SQLITE=true in .env to use SQLite

const postgresConfig: Options = {
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'carrierpilot',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  logging: isProduction ? false : console.log,
  pool: {
    max: isProduction ? 5 : 10,
    min: 1,
    acquire: 60000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  },
  dialectOptions: (isProduction || process.env.DB_SSL === 'true') ? {
    ssl: {
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
    },
    connectTimeout: 30000
  } : {}
};

const sqliteConfig: Options = {
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../data/accommodation.db'),
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  }
};

export const sequelize = new Sequelize(useSQLite ? sqliteConfig : postgresConfig);

// ─── Amenity Seed Data ────────────────────────────────────────────────────────
// These are the canonical amenity records. Names MUST match exactly what the
// PropertyEditPage sends. Safe to run on every startup (ON CONFLICT DO NOTHING).
const AMENITY_SEED = [
  // Basic
  { name: 'wifi',                display_name: 'WiFi / Internet',        icon: 'wifi',          category: 'basic',         is_popular: true,  display_order: 1  },
  { name: 'power_backup',        display_name: 'Power Backup / Inverter', icon: 'zap',           category: 'basic',         is_popular: true,  display_order: 2  },
  { name: 'water_supply',        display_name: '24x7 Water Supply',       icon: 'droplet',       category: 'basic',         is_popular: true,  display_order: 3  },
  { name: 'geyser',              display_name: 'Geyser / Hot Water',      icon: 'thermometer',   category: 'basic',         is_popular: true,  display_order: 4  },
  { name: 'washing_machine',     display_name: 'Washing Machine',         icon: 'shirt',         category: 'basic',         is_popular: false, display_order: 5  },
  { name: 'fridge',              display_name: 'Refrigerator',            icon: 'box',           category: 'basic',         is_popular: false, display_order: 6  },
  { name: 'tv',                  display_name: 'TV',                      icon: 'tv',            category: 'basic',         is_popular: false, display_order: 7  },
  { name: 'microwave',           display_name: 'Microwave',               icon: 'box',           category: 'basic',         is_popular: false, display_order: 8  },
  { name: 'iron',                display_name: 'Iron',                    icon: 'box',           category: 'basic',         is_popular: false, display_order: 9  },
  { name: 'housekeeping',        display_name: 'Housekeeping',            icon: 'sparkles',      category: 'other',         is_popular: true,  display_order: 43 },
  { name: 'laundry_service',     display_name: 'Laundry Service',         icon: 'shirt',         category: 'other',         is_popular: false, display_order: 42 },
  { name: 'lift',                display_name: 'Lift / Elevator',         icon: 'arrow-up',      category: 'other',         is_popular: false, display_order: 44 },
  // Comfort & Furnishing
  { name: 'ac',                  display_name: 'Air Conditioning',        icon: 'snowflake',     category: 'comfort',       is_popular: true,  display_order: 10 },
  { name: 'cooler',              display_name: 'Air Cooler',              icon: 'wind',          category: 'comfort',       is_popular: false, display_order: 11 },
  { name: 'fan',                 display_name: 'Ceiling Fan',             icon: 'fan',           category: 'comfort',       is_popular: true,  display_order: 12 },
  { name: 'attached_bathroom',   display_name: 'Attached Bathroom',       icon: 'bath',          category: 'comfort',       is_popular: true,  display_order: 13 },
  { name: 'attached_balcony',    display_name: 'Attached Balcony',        icon: 'square',        category: 'comfort',       is_popular: false, display_order: 14 },
  { name: 'furnished',           display_name: 'Fully Furnished',         icon: 'sofa',          category: 'comfort',       is_popular: true,  display_order: 15 },
  { name: 'wardrobe',            display_name: 'Wardrobe',                icon: 'archive',       category: 'comfort',       is_popular: true,  display_order: 16 },
  { name: 'study_table',         display_name: 'Study Table & Chair',     icon: 'square',        category: 'comfort',       is_popular: true,  display_order: 17 },
  { name: 'bed',                 display_name: 'Bed with Mattress',       icon: 'bed-double',    category: 'comfort',       is_popular: true,  display_order: 18 },
  // Security
  { name: 'cctv',                display_name: 'CCTV Surveillance',       icon: 'camera',        category: 'security',      is_popular: true,  display_order: 19 },
  { name: 'security_guard',      display_name: 'Security Guard',          icon: 'shield',        category: 'security',      is_popular: true,  display_order: 20 },
  { name: 'biometric_entry',     display_name: 'Biometric Entry',         icon: 'fingerprint',   category: 'security',      is_popular: false, display_order: 21 },
  { name: 'fire_safety',         display_name: 'Fire Safety',             icon: 'flame',         category: 'security',      is_popular: false, display_order: 22 },
  { name: 'first_aid',           display_name: 'First Aid Kit',           icon: 'cross',         category: 'security',      is_popular: false, display_order: 23 },
  // Food
  { name: 'breakfast',           display_name: 'Breakfast Included',      icon: 'coffee',        category: 'food',          is_popular: false, display_order: 24 },
  { name: 'lunch',               display_name: 'Lunch Included',          icon: 'utensils',      category: 'food',          is_popular: false, display_order: 25 },
  { name: 'dinner',              display_name: 'Dinner Included',         icon: 'utensils',      category: 'food',          is_popular: false, display_order: 26 },
  { name: 'kitchen_access',      display_name: 'Kitchen Access',          icon: 'chef-hat',      category: 'food',          is_popular: true,  display_order: 27 },
  { name: 'mess_facility',       display_name: 'Mess Facility',           icon: 'utensils',      category: 'food',          is_popular: true,  display_order: 28 },
  { name: 'ro_water',            display_name: 'RO Drinking Water',       icon: 'droplet',       category: 'food',          is_popular: true,  display_order: 29 },
  // Study
  { name: 'study_room',          display_name: 'Study Room',              icon: 'book',          category: 'study',         is_popular: true,  display_order: 30 },
  { name: 'reading_area',        display_name: 'Reading Area',            icon: 'book-open',     category: 'study',         is_popular: false, display_order: 31 },
  { name: 'library',             display_name: 'Library',                 icon: 'library',       category: 'study',         is_popular: false, display_order: 32 },
  { name: 'quiet_hours',         display_name: 'Quiet Hours Policy',      icon: 'volume-x',      category: 'study',         is_popular: false, display_order: 33 },
  // Entertainment / Recreation
  { name: 'gym',                 display_name: 'Gym / Fitness',           icon: 'dumbbell',      category: 'entertainment', is_popular: false, display_order: 34 },
  { name: 'indoor_games',        display_name: 'Indoor Games',            icon: 'gamepad-2',     category: 'entertainment', is_popular: false, display_order: 35 },
  { name: 'common_room',         display_name: 'Common Room / Lounge',    icon: 'users',         category: 'entertainment', is_popular: true,  display_order: 36 },
  { name: 'rooftop_access',      display_name: 'Rooftop / Terrace',       icon: 'sun',           category: 'entertainment', is_popular: false, display_order: 37 },
  { name: 'garden',              display_name: 'Garden Area',             icon: 'trees',         category: 'entertainment', is_popular: false, display_order: 38 },
  // Parking
  { name: 'two_wheeler_parking', display_name: 'Two-Wheeler Parking',     icon: 'bike',          category: 'parking',       is_popular: true,  display_order: 39 },
  { name: 'four_wheeler_parking',display_name: 'Car Parking',             icon: 'car',           category: 'parking',       is_popular: false, display_order: 40 },
  { name: 'covered_parking',     display_name: 'Covered Parking',         icon: 'warehouse',     category: 'parking',       is_popular: false, display_order: 41 },
  // Other
  { name: 'wheelchair_access',   display_name: 'Wheelchair Accessible',   icon: 'accessibility', category: 'other',         is_popular: false, display_order: 45 },
  { name: 'pet_friendly',        display_name: 'Pet Friendly',            icon: 'dog',           category: 'other',         is_popular: false, display_order: 46 },
];

const seedAmenities = async (): Promise<void> => {
  try {
    const count = await sequelize.query(
      'SELECT COUNT(*) as cnt FROM amenities',
      { type: 'SELECT' as any }
    ) as any[];
    const existing = parseInt((count[0] as any)?.cnt ?? (count[0] as any)?.['count(*)'] ?? '0', 10);

    if (existing >= AMENITY_SEED.length) {
      console.log(`✅ Amenities table already seeded (${existing} rows) — skipping.`);
      return;
    }

    console.log(`🌱 Seeding amenities table (found ${existing}, need ${AMENITY_SEED.length})...`);

    // Use INSERT ON CONFLICT DO NOTHING so we can safely re-run anytime
    for (const a of AMENITY_SEED) {
      await sequelize.query(
        `INSERT INTO amenities (name, display_name, icon, category, is_popular, display_order, is_active, created_at)
         VALUES (:name, :display_name, :icon, :category, :is_popular, :display_order, true, NOW())
         ON CONFLICT (name) DO UPDATE SET display_name = EXCLUDED.display_name`,
        {
          replacements: a,
          type: 'INSERT' as any
        }
      );
    }
    console.log(`✅ Amenities seeded: ${AMENITY_SEED.length} rows inserted/updated.`);
  } catch (err: any) {
    // SQLite uses different syntax — try INSERT OR REPLACE
    try {
      for (const a of AMENITY_SEED) {
        await sequelize.query(
          `INSERT OR REPLACE INTO amenities (name, display_name, icon, category, is_popular, display_order, is_active, created_at)
           VALUES (:name, :display_name, :icon, :category, :is_popular, :display_order, 1, datetime('now'))`,
          { replacements: a, type: 'INSERT' as any }
        );
      }
      console.log(`✅ Amenities seeded (SQLite): ${AMENITY_SEED.length} rows.`);
    } catch (e: any) {
      console.error('⚠️ Amenity seeding failed:', e.message);
    }
  }
};

export const connectDatabase = async (maxRetries = 5): Promise<void> => {
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      await sequelize.authenticate();
      console.log('✅ Accommodation Service: Database connected successfully');
      
      // Sync models 
      await sequelize.sync({ force: false });
      console.log('📊 Accommodation Service: Models synchronized');
      
      // Manually add room_types column if it doesn't exist
      try {
        await sequelize.query(`ALTER TABLE properties ADD COLUMN room_types TEXT;`);
        console.log('📊 Added room_types column');
      } catch (e: any) {
        // Column might already exist
        if (!e.message.includes('duplicate column') && !e.message.includes('already exists')) {
          console.log('ℹ️ room_types column may already exist');
        }
      }

      // Add cover_photo_url to roommate_profiles if it doesn't exist
      try {
        await sequelize.query(`ALTER TABLE roommate_profiles ADD COLUMN cover_photo_url TEXT;`);
        console.log('📊 Added cover_photo_url column to roommate_profiles');
      } catch (e: any) {
        if (!e.message.includes('duplicate column') && !e.message.includes('already exists')) {
          console.log('ℹ️ cover_photo_url column may already exist in roommate_profiles');
        }
      }

      // ─── Drop ALL FK constraints on connection_requests ───────────────────
      // DB-level FKs that reference roommate_profiles block sends for non-profiled users.
      // We dynamically find and drop ALL FKs on this table so we never miss one.
      try {
        const fkRows = await sequelize.query(`
          SELECT tc.constraint_name
          FROM information_schema.table_constraints AS tc
          WHERE tc.constraint_type = 'FOREIGN KEY'
            AND tc.table_name = 'connection_requests'
        `, { type: 'SELECT' as any }) as any[];

        for (const row of fkRows) {
          const constraintName = row.constraint_name;
          try {
            await sequelize.query(`ALTER TABLE connection_requests DROP CONSTRAINT IF EXISTS "${constraintName}";`);
            console.log(`✅ Dropped connection_requests FK: ${constraintName}`);
          } catch (e: any) {
            console.warn(`⚠️ Could not drop FK ${constraintName}: ${e.message}`);
          }
        }
        if (fkRows.length === 0) {
          console.log('ℹ️ No FK constraints found on connection_requests — table is clean.');
        }
      } catch (e: any) {
        console.warn('⚠️ FK discovery query failed:', e.message);
      }

      // ─── Auto-seed amenities on every startup ──────────────────────────
      await seedAmenities();
      
      return;
    } catch (error: any) {
      retries++;
      console.error(`❌ Accommodation Service: Database connection failed (attempt ${retries}/${maxRetries})`);
      console.error(`   Error: ${error.message}`);
      
      if (retries === maxRetries) {
        throw new Error(`Failed to connect to database after ${maxRetries} attempts`);
      }
      
      console.log(`⏳ Retrying in 5 seconds...`);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
};

export default sequelize;

