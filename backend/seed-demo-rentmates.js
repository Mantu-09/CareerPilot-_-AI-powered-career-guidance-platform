/**
 * ============================================================
 * DEMO RENTMATE SEED SCRIPT
 * CareerPilot — Find Roommate Feature Testing
 * ============================================================
 * Creates 10 demo users + rentmate profiles for QA testing.
 * All demo accounts use email: demo[N]@careerpilot.software
 * Password for ALL demo accounts: Demo@1234
 *
 * TO DELETE ALL DEMO DATA AFTER TESTING, run:
 *   node seed-demo-rentmates.js --cleanup
 * ============================================================
 */

require('dotenv').config({ path: './.env' });
const { Sequelize, DataTypes, Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// ── DB Connection ─────────────────────────────────────────────
const sequelize = new Sequelize(
  process.env.DB_NAME || 'postgres',
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '6543'),
    dialect: 'postgres',
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false },
    },
    logging: false,
  }
);

// ── Demo Users Data ───────────────────────────────────────────
const DEMO_PASSWORD = 'Demo@1234';
const DEMO_TAG = 'DEMO_RENTMATE_SEED'; // stored in bio for cleanup

const demoUsers = [
  {
    name: 'Aarav Sharma',
    email: 'demo1@careerpilot.software',
    gender: 'male',
    age: 20,
    occupation: 'student',
    institution: 'LPU, Phagwara',
    preferredCity: 'Phagwara',
    preferredLocality: 'Lovely Professional University Area',
    budgetMin: 4000,
    budgetMax: 7000,
    bio: `[${DEMO_TAG}] B.Tech 2nd year student. Looking for a calm, studious roommate near LPU campus.`,
    interests: ['coding', 'cricket', 'chess'],
    languages: ['Hindi', 'English'],
    sleepSchedule: 'early_bird',
    foodPreference: 'vegetarian',
    smoking: 'never',
    drinking: 'never',
    personalityType: 'introvert',
    lookingForGender: 'male',
    stayDuration: 'long_term',
    cleanlinessLevel: 4,
    noiseTolerance: 2,
  },
  {
    name: 'Priya Verma',
    email: 'demo2@careerpilot.software',
    gender: 'female',
    age: 22,
    occupation: 'student',
    institution: 'Chandigarh University',
    preferredCity: 'Chandigarh',
    preferredLocality: 'Sector 26',
    budgetMin: 6000,
    budgetMax: 10000,
    bio: `[${DEMO_TAG}] MBA student. Neat, responsible. Prefer female flatmate. No smoking zone please!`,
    interests: ['reading', 'yoga', 'cooking'],
    languages: ['Hindi', 'English', 'Punjabi'],
    sleepSchedule: 'early_bird',
    foodPreference: 'vegetarian',
    smoking: 'never',
    drinking: 'never',
    personalityType: 'ambivert',
    lookingForGender: 'female',
    stayDuration: 'long_term',
    cleanlinessLevel: 5,
    noiseTolerance: 3,
  },
  {
    name: 'Rohan Mehta',
    email: 'demo3@careerpilot.software',
    gender: 'male',
    age: 25,
    occupation: 'working_professional',
    institution: 'Infosys, Pune',
    preferredCity: 'Pune',
    preferredLocality: 'Hinjewadi',
    budgetMin: 8000,
    budgetMax: 14000,
    bio: `[${DEMO_TAG}] Software engineer. Chill guy, clean, works from office. Looking for same vibe roommate.`,
    interests: ['gaming', 'movies', 'gym'],
    languages: ['Hindi', 'English', 'Marathi'],
    sleepSchedule: 'night_owl',
    foodPreference: 'non_vegetarian',
    smoking: 'never',
    drinking: 'socially',
    personalityType: 'ambivert',
    lookingForGender: 'any',
    stayDuration: 'long_term',
    cleanlinessLevel: 3,
    noiseTolerance: 4,
  },
  {
    name: 'Sneha Patel',
    email: 'demo4@careerpilot.software',
    gender: 'female',
    age: 21,
    occupation: 'student',
    institution: 'BITS Pilani Goa',
    preferredCity: 'Goa',
    preferredLocality: 'Panaji',
    budgetMin: 5000,
    budgetMax: 9000,
    bio: `[${DEMO_TAG}] Engineering student, love music and art. Looking for a creative, friendly roommate.`,
    interests: ['music', 'painting', 'photography'],
    languages: ['Gujarati', 'Hindi', 'English'],
    sleepSchedule: 'flexible',
    foodPreference: 'eggetarian',
    smoking: 'never',
    drinking: 'socially',
    personalityType: 'extrovert',
    lookingForGender: 'female',
    stayDuration: 'flexible',
    cleanlinessLevel: 3,
    noiseTolerance: 4,
  },
  {
    name: 'Vikram Singh',
    email: 'demo5@careerpilot.software',
    gender: 'male',
    age: 23,
    occupation: 'working_professional',
    institution: 'TCS, Bangalore',
    preferredCity: 'Bangalore',
    preferredLocality: 'Koramangala',
    budgetMin: 10000,
    budgetMax: 18000,
    bio: `[${DEMO_TAG}] IT professional at TCS. Gym freak, early sleeper. Need roommate who respects space.`,
    interests: ['gym', 'running', 'cooking'],
    languages: ['Hindi', 'English', 'Punjabi'],
    sleepSchedule: 'early_bird',
    foodPreference: 'non_vegetarian',
    smoking: 'never',
    drinking: 'socially',
    personalityType: 'introvert',
    lookingForGender: 'male',
    stayDuration: 'long_term',
    cleanlinessLevel: 4,
    noiseTolerance: 2,
  },
  {
    name: 'Ananya Rao',
    email: 'demo6@careerpilot.software',
    gender: 'female',
    age: 24,
    occupation: 'working_professional',
    institution: 'Deloitte, Hyderabad',
    preferredCity: 'Hyderabad',
    preferredLocality: 'Gachibowli',
    budgetMin: 9000,
    budgetMax: 15000,
    bio: `[${DEMO_TAG}] Consultant. Love cooking and Netflix. Prefer quiet, organized co-living setup.`,
    interests: ['cooking', 'netflix', 'travel'],
    languages: ['Telugu', 'Hindi', 'English'],
    sleepSchedule: 'flexible',
    foodPreference: 'vegetarian',
    smoking: 'never',
    drinking: 'never',
    personalityType: 'ambivert',
    lookingForGender: 'female',
    stayDuration: 'long_term',
    cleanlinessLevel: 5,
    noiseTolerance: 3,
  },
  {
    name: 'Kabir Joshi',
    email: 'demo7@careerpilot.software',
    gender: 'male',
    age: 19,
    occupation: 'student',
    institution: 'IIT Delhi',
    preferredCity: 'Delhi',
    preferredLocality: 'Hauz Khas',
    budgetMin: 6000,
    budgetMax: 11000,
    bio: `[${DEMO_TAG}] IIT student, into tech and startups. Looking for driven, ambitious roommate.`,
    interests: ['startups', 'coding', 'football'],
    languages: ['Hindi', 'English'],
    sleepSchedule: 'night_owl',
    foodPreference: 'no_preference',
    smoking: 'never',
    drinking: 'socially',
    personalityType: 'ambivert',
    lookingForGender: 'any',
    stayDuration: 'long_term',
    cleanlinessLevel: 3,
    noiseTolerance: 4,
  },
  {
    name: 'Divya Nair',
    email: 'demo8@careerpilot.software',
    gender: 'female',
    age: 26,
    occupation: 'freelancer',
    institution: 'Self-employed',
    preferredCity: 'Mumbai',
    preferredLocality: 'Bandra',
    budgetMin: 12000,
    budgetMax: 22000,
    bio: `[${DEMO_TAG}] Freelance designer. Work from home, need good wifi environment. Friendly, respectful.`,
    interests: ['design', 'yoga', 'books'],
    languages: ['Malayalam', 'Hindi', 'English'],
    sleepSchedule: 'flexible',
    foodPreference: 'non_vegetarian',
    smoking: 'never',
    drinking: 'socially',
    personalityType: 'introvert',
    lookingForGender: 'female',
    stayDuration: 'long_term',
    cleanlinessLevel: 4,
    noiseTolerance: 2,
    workFromHome: true,
  },
  {
    name: 'Arjun Kapoor',
    email: 'demo9@careerpilot.software',
    gender: 'male',
    age: 21,
    occupation: 'student',
    institution: 'Amity University, Noida',
    preferredCity: 'Noida',
    preferredLocality: 'Sector 62',
    budgetMin: 5000,
    budgetMax: 8500,
    bio: `[${DEMO_TAG}] Law student. Peaceful, respectful. Looking for short-term accommodation near campus.`,
    interests: ['law', 'reading', 'badminton'],
    languages: ['Hindi', 'English'],
    sleepSchedule: 'early_bird',
    foodPreference: 'vegetarian',
    smoking: 'never',
    drinking: 'never',
    personalityType: 'introvert',
    lookingForGender: 'male',
    stayDuration: 'short_term',
    cleanlinessLevel: 4,
    noiseTolerance: 2,
  },
  {
    name: 'Meera Krishnan',
    email: 'demo10@careerpilot.software',
    gender: 'female',
    age: 23,
    occupation: 'student',
    institution: 'NIFT, Chennai',
    preferredCity: 'Chennai',
    preferredLocality: 'T. Nagar',
    budgetMin: 5500,
    budgetMax: 9000,
    bio: `[${DEMO_TAG}] Fashion design student. Creative, tidy, music lover. Female flatmates preferred.`,
    interests: ['fashion', 'music', 'art'],
    languages: ['Tamil', 'English', 'Hindi'],
    sleepSchedule: 'flexible',
    foodPreference: 'vegetarian',
    smoking: 'never',
    drinking: 'never',
    personalityType: 'extrovert',
    lookingForGender: 'female',
    stayDuration: 'long_term',
    cleanlinessLevel: 4,
    noiseTolerance: 3,
  },
];

// ── Helpers ───────────────────────────────────────────────────
async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

// ── Main Seed ─────────────────────────────────────────────────
async function seed() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to Supabase PostgreSQL\n');

    const hashedPassword = await hashPassword(DEMO_PASSWORD);
    const createdUsers = [];

    for (const demo of demoUsers) {
      console.log(`👤 Creating user: ${demo.name} (${demo.email})`);

      // Check if user already exists
      const [existingUser] = await sequelize.query(
        `SELECT id FROM users WHERE email = $1 LIMIT 1`,
        { bind: [demo.email], type: sequelize.QueryTypes.SELECT }
      );

      let userId;
      if (existingUser) {
        userId = existingUser.id;
        console.log(`   ↳ User already exists, skipping user creation (id: ${userId})`);
      } else {
        userId = uuidv4();
        await sequelize.query(
          `INSERT INTO users (id, email, password, role, status, email_verified, phone_verified, session_version, created_at, updated_at)
           VALUES ($1, $2, $3, 'student', 'active', true, false, 1, NOW(), NOW())`,
          { bind: [userId, demo.email, hashedPassword] }
        );
        console.log(`   ↳ User created (id: ${userId})`);
      }

      // Check if rentmate profile already exists
      const [existingProfile] = await sequelize.query(
        `SELECT id FROM roommate_profiles WHERE user_id = $1 LIMIT 1`,
        { bind: [userId], type: sequelize.QueryTypes.SELECT }
      );

      if (existingProfile) {
        console.log(`   ↳ Rentmate profile already exists, skipping\n`);
        createdUsers.push({ name: demo.name, email: demo.email, userId });
        continue;
      }

      const profileId = uuidv4();
      await sequelize.query(
        `INSERT INTO roommate_profiles (
          id, user_id, display_name, age, gender, occupation,
          institution_or_company, preferred_city, preferred_locality,
          preferred_cities, preferred_localities,
          budget_min, budget_max, stay_duration,
          sleep_schedule, food_preference, smoking, drinking,
          personality_type, looking_for_gender,
          bio, interests, languages,
          cleanliness_level, noise_tolerance,
          work_from_home, has_pets, pet_friendly,
          shared_groceries, party_habits, guest_frequency,
          cooking_frequency, study_music, common_area_usage,
          ac_preference, room_temperature, social_level,
          is_verified, trust_score, privacy_level,
          show_photo_to, show_contact_to,
          show_institution, show_exact_location, anonymous_until_match,
          is_actively_searching, is_profile_complete,
          profile_views, matches_count,
          match_score_threshold, created_at, updated_at, last_active
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9,
          $10, $11,
          $12, $13, $14,
          $15, $16, $17, $18,
          $19, $20,
          $21, $22, $23,
          $24, $25,
          $26, false, true,
          false, 'occasionally', 'sometimes',
          'few_times_week', false, 'moderate',
          false, 'moderate', 3,
          false, 60, 'public',
          'everyone', 'matches_only',
          true, false, false,
          true, true,
          0, 0,
          50, NOW(), NOW(), NOW()
        )`,
        {
          bind: [
            profileId,                              // $1  id
            userId,                                 // $2  user_id
            demo.name,                              // $3  display_name
            demo.age,                               // $4  age
            demo.gender,                            // $5  gender
            demo.occupation,                        // $6  occupation
            demo.institution,                       // $7  institution_or_company
            demo.preferredCity,                     // $8  preferred_city
            demo.preferredLocality,                 // $9  preferred_locality
            JSON.stringify([demo.preferredCity]),   // $10 preferred_cities
            JSON.stringify([demo.preferredLocality]),// $11 preferred_localities
            demo.budgetMin,                         // $12 budget_min
            demo.budgetMax,                         // $13 budget_max
            demo.stayDuration,                      // $14 stay_duration
            demo.sleepSchedule,                     // $15 sleep_schedule
            demo.foodPreference,                    // $16 food_preference
            demo.smoking,                           // $17 smoking
            demo.drinking,                          // $18 drinking
            demo.personalityType,                   // $19 personality_type
            demo.lookingForGender,                  // $20 looking_for_gender
            demo.bio,                               // $21 bio
            JSON.stringify(demo.interests),         // $22 interests
            JSON.stringify(demo.languages),         // $23 languages
            demo.cleanlinessLevel,                  // $24 cleanliness_level
            demo.noiseTolerance,                    // $25 noise_tolerance
            demo.workFromHome || false,             // $26 work_from_home
          ],
        }
      );
      console.log(`   ↳ Rentmate profile created (id: ${profileId})\n`);
      createdUsers.push({ name: demo.name, email: demo.email, userId, profileId });
    }

    console.log('\n🎉 ═══════════════════════════════════════════════════');
    console.log('   DEMO DATA SEEDED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════════════════\n');
    console.log('📋 Demo Accounts Summary:');
    console.log('   Password for ALL accounts: Demo@1234\n');
    createdUsers.forEach((u, i) => {
      console.log(`   ${i + 1}. ${u.name.padEnd(20)} → ${u.email}`);
    });
    console.log('\n🗑️  To delete all demo data later, run:');
    console.log('   node seed-demo-rentmates.js --cleanup\n');

  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    if (error.original) console.error('   DB Error:', error.original.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// ── Cleanup ───────────────────────────────────────────────────
async function cleanup() {
  try {
    await sequelize.authenticate();
    console.log('🧹 Starting cleanup of demo data...\n');

    const demoEmails = demoUsers.map(u => u.email);

    // Get user IDs
    const users = await sequelize.query(
      `SELECT id, name, email FROM users WHERE email = ANY($1::text[])`,
      { bind: [demoEmails], type: sequelize.QueryTypes.SELECT }
    );

    if (users.length === 0) {
      console.log('ℹ️  No demo users found. Nothing to clean up.');
      return;
    }

    const userIds = users.map(u => u.id);

    // Delete roommate profiles
    const [, profilesDeleted] = await sequelize.query(
      `DELETE FROM roommate_profiles WHERE user_id = ANY($1::uuid[])`,
      { bind: [userIds] }
    );
    console.log(`✅ Deleted ${users.length} rentmate profile(s)`);

    // Delete roommate matches involving those profiles
    // (handled by CASCADE on DB level usually, but just in case)
    
    // Delete users
    await sequelize.query(
      `DELETE FROM users WHERE id = ANY($1::uuid[])`,
      { bind: [userIds] }
    );
    console.log(`✅ Deleted ${users.length} demo user(s)\n`);

    console.log('🎉 Cleanup complete! All demo data removed.');
    users.forEach(u => console.log(`   ✗ Removed: ${u.email}`));

  } catch (error) {
    console.error('❌ Cleanup failed:', error.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// ── Entry Point ───────────────────────────────────────────────
const isCleanup = process.argv.includes('--cleanup');
if (isCleanup) {
  cleanup();
} else {
  seed();
}
