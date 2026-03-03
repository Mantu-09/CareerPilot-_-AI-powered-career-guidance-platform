/**
 * Seed Admin User Script
 * Creates the default admin user for CareerPilot
 * Email: admin@careerpilot.com
 */

const { Sequelize, DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const sequelize = new Sequelize({
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'postgres',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'MantuCareerPilot2026',
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});

async function seedAdmin() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Check if Users table exists (could be "Users" or "users")
    const [results] = await sequelize.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND (table_name = 'Users' OR table_name = 'users')
    `);

    console.log('Table query results:', JSON.stringify(results));

    if (!results || results.length === 0) {
      console.log('❌ Users table does not exist. Starting auth-service to create tables...');
      console.log('   Please ensure the auth-service is running on port 3001');
      process.exit(1);
    }
    
    // Result is an array of strings like ["users"] - get the first one
    const tableName = typeof results[0] === 'string' ? results[0] : results[0].table_name;
    console.log(`✅ Found table: ${tableName}`);

    // Check if admin already exists
    const [existingAdmin] = await sequelize.query(`
      SELECT id FROM "${tableName}" WHERE email = 'admin@careerpilot.com'
    `);

    const ADMIN_PASSWORD = 'MantuCareerPilot@2026$$';

    if (existingAdmin.length > 0) {
      console.log('⚠️ Admin user already exists. Updating password...');
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);
      await sequelize.query(`
        UPDATE "${tableName}" 
        SET password = :password, role = 'super_admin', status = 'active', email_verified = true
        WHERE email = 'admin@careerpilot.com'
      `, {
        replacements: { password: hashedPassword }
      });
      console.log('✅ Admin password updated');
    } else {
      // Create admin user with snake_case column names
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);
      
      await sequelize.query(`
        INSERT INTO "${tableName}" (id, email, password, role, status, email_verified, phone_verified, created_at, updated_at)
        VALUES (
          gen_random_uuid(),
          'admin@careerpilot.com',
          :password,
          'super_admin',
          'active',
          true,
          false,
          NOW(),
          NOW()
        )
      `, {
        replacements: { password: hashedPassword }
      });
      console.log('✅ Admin user created successfully');
    }

    console.log('\n📧 Admin Credentials:');
    console.log('   Email: admin@careerpilot.com');
    console.log('   Password: MantuCareerPilot@2026$$');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

seedAdmin();
