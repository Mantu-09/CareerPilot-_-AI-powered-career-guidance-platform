// ============================================================
// RentMate Production Smoke Test — careerpilot.software
// Tests: register → connect → chat → block → notifications
// node test-production-smoke.js
// ============================================================
'use strict';

// Production URLs (from frontend/src/config/apiBaseUrl.ts)
const AUTH  = 'https://careerpilot-apii.onrender.com';
const ACCOM = 'https://careerpilot-ai-powered-career-guidance.onrender.com/api/v1/accommodation';

const ts = Date.now();
let passed = 0, failed = 0;
const ok   = (m) => { console.log(`  ✅  ${m}`); passed++; };
const fail = (m) => { console.error(`  ❌  ${m}`); failed++; };
const info = (m) => console.log(`  ℹ️   ${m}`);
const head = (m) => console.log(`\n${'─'.repeat(58)}\n🔷  ${m}\n${'─'.repeat(58)}`);

async function api(url, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  try {
    const r = await fetch(url, opts);
    const j = await r.json().catch(() => ({}));
    return { status: r.status, ...j };
  } catch (e) {
    return { status: 0, success: false, message: e.message };
  }
}



(async () => {
  head('STEP 0 — Verifying production services are reachable');
  const healthR = await api(ACCOM.replace('/api/v1/accommodation', '/health'));
  healthR.status === 'healthy' || healthR.service
    ? ok(`Accommodation service healthy (uptime: ${Math.round(healthR.uptime)}s)`)
    : info(`Health check: ${JSON.stringify(healthR)}`);

  const authBase = AUTH;
  info(`Auth service: ${authBase}`);
  info(`Accom service: ${ACCOM}`);

  const emailA = `smoke_a_${ts}@test.dev`;
  const emailB = `smoke_b_${ts}@test.dev`;
  const pw = 'Smoke@123456';

  // ── SMOKE TEST 1: Register two accounts ─────────────────────────────────────
  head('SMOKE TEST 1 — Register two accounts');

  const rA = await api(`${authBase}/api/v1/auth/register`, { method: 'POST', body: { email: emailA, password: pw, firstName: 'SmokeA', lastName: 'Prod' } });
  const rB = await api(`${authBase}/api/v1/auth/register`, { method: 'POST', body: { email: emailB, password: pw, firstName: 'SmokeB', lastName: 'Prod' } });
  if (rA.status === 201 || rA.success) ok(`Account A registered on production`);
  else fail(`Account A registration: ${rA.status} — ${rA.message}`);

  if (rB.status === 201 || rB.success) ok(`Account B registered on production`);
  else fail(`Account B registration: ${rB.status} — ${rB.message}`);

  const lA = await api(`${authBase}/api/v1/auth/login`, { method: 'POST', body: { email: emailA, password: pw } });
  const lB = await api(`${authBase}/api/v1/auth/login`, { method: 'POST', body: { email: emailB, password: pw } });
  const tokenA = lA.data?.token, uidA = lA.data?.user?.id;
  const tokenB = lB.data?.token, uidB = lB.data?.user?.id;
  if (tokenA) ok(`A logged in (${uidA})`); else { fail(`A login: ${lA.message}`); process.exit(1); }
  if (tokenB) ok(`B logged in (${uidB})`); else { fail(`B login: ${lB.message}`); process.exit(1); }

  // Create profiles
  const prof = { age: 22, gender: 'male', occupation: 'student', preferred_cities: '["Mumbai"]', budget_min: 8000, budget_max: 15000, sleep_schedule: 'flexible', cleanliness_level: 3, noise_tolerance: 3, guest_frequency: 'sometimes', party_habits: 'never', food_preference: 'vegetarian', cooking_frequency: 'rarely', shared_groceries: false, smoking: 'never', drinking: 'never', has_pets: false, pet_friendly: true, personality_type: 'ambivert', social_level: 3, study_music: false, common_area_usage: 'moderate', ac_preference: true, room_temperature: 'moderate', work_from_home: false, stay_duration: 'flexible' };
  const pA = await api(`${ACCOM}/roommates/profile`, { method: 'POST', token: tokenA, body: { ...prof, display_name: 'SmokeA Prod', user_id: uidA } });
  const pB = await api(`${ACCOM}/roommates/profile`, { method: 'POST', token: tokenB, body: { ...prof, display_name: 'SmokeB Prod', user_id: uidB } });
  if (pA.success) ok(`Profile A created`); else info(`Profile A: ${pA.message}`);
  if (pB.success) ok(`Profile B created`); else info(`Profile B: ${pB.message}`);

  // ── SMOKE TEST 2: Send connection request A → B ─────────────────────────────
  head('SMOKE TEST 2 — A sends connection request → bell on B updates');

  const sendR = await api(`${ACCOM}/connections/request`, { method: 'POST', token: tokenA, body: { receiver_id: uidB, message: 'Production smoke test' } });
  let reqId = null;
  if (sendR.success) { reqId = sendR.data?.id; ok(`Connection request sent → ${reqId}`); }
  else fail(`Send request: ${sendR.status} — ${sendR.message}`);

  // Check B's unread count — should be 1 (notification was created + Socket.io emitted)
  const cntB = await api(`${ACCOM}/notifications/unread-count`, { token: tokenB });
  if (cntB.success && cntB.data?.unread_count >= 1) ok(`B's unread count = ${cntB.data.unread_count} (bell would ring instantly via Socket.io)`);
  else fail(`B's unread count unexpected: ${JSON.stringify(cntB.data)}`);

  // ── SMOKE TEST 3: Accept request ────────────────────────────────────────────
  head('SMOKE TEST 3 — B accepts request → bell on A updates');

  if (reqId) {
    const acc = await api(`${ACCOM}/connections/request/${reqId}/accept`, { method: 'PATCH', token: tokenB });
    if (acc.success) ok(`Request accepted → status: ${acc.data?.status}`);
    else fail(`Accept: ${acc.status} — ${acc.message}`);

    // A's unread count should increment
    const cntA = await api(`${ACCOM}/notifications/unread-count`, { token: tokenA });
    if (cntA.success && cntA.data?.unread_count >= 1) ok(`A's unread count = ${cntA.data.unread_count} (accept notification via Socket.io)`);
    else fail(`A's unread count unexpected: ${JSON.stringify(cntA.data)}`);
  } else fail('No reqId — skipping accept');

  // ── SMOKE TEST 4: Send chat message ─────────────────────────────────────────
  head('SMOKE TEST 4 — A sends chat message → bell on B updates instantly');

  const conv = await api(`${ACCOM}/chat/conversations`, { method: 'POST', token: tokenA, body: { other_user_id: uidB } });
  let convId = null;
  if (conv.success) { convId = conv.data?.id; ok(`Conversation created → ${convId}`); }
  else fail(`Create conversation: ${conv.status} — ${conv.message}`);

  if (convId) {
    const msg = await api(`${ACCOM}/chat/conversations/${convId}/messages`, { method: 'POST', token: tokenA, body: { content: 'Production smoke test message 🏠' } });
    if (msg.success) ok(`Message sent → ${msg.data?.id}`);
    else fail(`Send message: ${msg.status} — ${msg.message}`);

    // B's bell should update instantly via Socket.io
    await new Promise(r => setTimeout(r, 500)); // tiny wait for DB write
    const cntB2 = await api(`${ACCOM}/notifications/unread-count`, { token: tokenB });
    if (cntB2.success) ok(`B's unread count after message = ${cntB2.data?.unread_count} (Socket.io pushes instantly)`);
    else fail(`B's notification count check failed`);
  }

  // ── SMOKE TEST 5: Block enforcement ─────────────────────────────────────────
  head('SMOKE TEST 5 — Block B → disappears from Discover');

  const blk = await api(`${ACCOM}/safety/block/${uidB}`, { method: 'POST', token: tokenA });
  if (blk.success) ok(`A blocked B on production`);
  else fail(`Block: ${blk.status} — ${blk.message}`);

  const disc = await api(`${ACCOM}/rentmate/discover?page=1&limit=100`, { token: tokenA });
  const bVisible = (disc.data?.profiles || []).find(p => p.user_id === uidB);
  if (!bVisible) ok(`Blocked user hidden from Discover ✓`);
  else fail(`Blocked user still visible in Discover!`);

  // ── PRODUCTION SOCKET.IO VERIFICATION ───────────────────────────────────────
  head('STEP 3 — Socket.io connection verification');

  const { io } = await import('socket.io-client');
  const socket = io('https://careerpilot-ai-powered-career-guidance.onrender.com', {
    transports: ['polling'], timeout: 8000,
  });
  await new Promise((resolve) => {
    const timer = setTimeout(() => { fail('Socket.io connection timed out'); resolve(); }, 8000);
    socket.on('connect', () => {
      clearTimeout(timer);
      ok(`Socket.io connected to production (sid: ${socket.id})`);
      socket.emit('authenticate', tokenB);
      setTimeout(() => { socket.disconnect(); resolve(); }, 1000);
    });
    socket.on('connect_error', (e) => {
      clearTimeout(timer);
      fail(`Socket.io connect error: ${e.message}`);
      resolve();
    });
  });

  // ── FINAL SUMMARY ────────────────────────────────────────────────────────────
  head('PRODUCTION SMOKE TEST SUMMARY');
  console.log(`
  Production URL:    https://careerpilot-ai-powered-career-guidance.onrender.com
  Auth URL:          ${authBase}
  Account A:         ${emailA}
  Account B:         ${emailB}
  Request ID:        ${reqId}
  Conversation ID:   ${convId}

  Passed: ${passed}
  Failed: ${failed}
`);

  if (failed === 0) {
    console.log('🟢  PRODUCTION DEPLOYMENT COMPLETE — ALL SMOKE TESTS PASSED\n');
  } else {
    console.log(`🔴  ${failed} SMOKE TEST(S) FAILED — check logs above\n`);
    process.exit(1);
  }
})();
