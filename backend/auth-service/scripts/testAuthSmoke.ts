// Explicitly opt-in to local development database before any module is loaded
process.env.CF_USE_DEV_ENV = 'true';

async function runSmoke() {
  console.log('=== AUTH & USER.MODEL SMOKE TEST ===');

  const { sequelize, printTargetDb } = await import('../src/config/database');
  const { default: User } = await import('../src/models/User.model');
  const { UserRole, UserStatus } = await import('../src/types/index');

  printTargetDb();

  // Guard: Fail immediately if not pointed to local dev DB
  const currentConfig = (sequelize as any).config;
  const currentHost = currentConfig?.host || 'unknown';
  const currentDb = currentConfig?.database || 'unknown';
  console.log(`Connecting to: Host=${currentHost}, DB=${currentDb}`);
  if (currentHost !== 'localhost' && currentHost !== '127.0.0.1' && currentHost !== '::1') {
    throw new Error(`SAFETY BLOCK: Refusing to run smoke test against non-local host: ${currentHost}`);
  }

  await sequelize.authenticate();
  console.log('Database connected successfully.');

  const testEmail = `auth_smoke_${Date.now()}@example.com`;
  const testPassword = 'SecurePassword123!';

  console.log('1. Creating test user in local PostgreSQL (User.create)...');
  const user = await User.create({
    email: testEmail,
    password: testPassword,
    role: UserRole.STUDENT,
    status: UserStatus.ACTIVE,
    emailVerified: false,
    phoneVerified: false,
    sessionVersion: 1
  });
  console.log(`   User created: ID=${user.id}, email=${user.email}, role=${user.role}, sessionVersion=${user.sessionVersion}`);

  console.log('2. Testing validatePassword with CORRECT password...');
  const isMatch = await user.validatePassword(testPassword);
  console.log(`   Result: ${isMatch} (expected true)`);
  if (!isMatch) throw new Error('validatePassword failed for correct password');

  console.log('3. Testing validatePassword with INCORRECT password...');
  const isMismatch = await user.validatePassword('WrongPassword!');
  console.log(`   Result: ${isMismatch} (expected false)`);
  if (isMismatch) throw new Error('validatePassword succeeded for incorrect password');

  console.log('4. Finding user in database (User.findOne)...');
  const foundUser = await User.findOne({ where: { email: testEmail } });
  if (!foundUser) throw new Error('User not found by email');
  console.log(`   Found user: ID=${foundUser.id}, email=${foundUser.email}`);

  console.log('5. Testing update and reload...');
  foundUser.emailVerified = true;
  await foundUser.save();
  await foundUser.reload();
  console.log(`   Updated emailVerified: ${foundUser.emailVerified} (expected true)`);
  if (!foundUser.emailVerified) throw new Error('Update emailVerified failed');

  console.log('6. Cleaning up test user...');
  await User.destroy({ where: { id: user.id } });
  const checkDeleted = await User.findOne({ where: { id: user.id } });
  console.log(`   Check deleted: ${checkDeleted === null ? 'CLEANED UP' : 'STILL EXISTS'}`);

  await sequelize.close();
  console.log('=== AUTH & USER.MODEL SMOKE TEST: ALL PASSED ===');
}

runSmoke().catch((err) => {
  console.error('Smoke test FAILED:', err);
  process.exit(1);
});
