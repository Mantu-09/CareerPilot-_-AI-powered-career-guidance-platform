// Quick auth probe — find the actual auth response body
const AUTH = 'http://localhost:3001/api/v1/auth';

async function probe() {
  // Try register
  const reg = await fetch(`${AUTH}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'QA Test Student',
      email: `qa_probe_${Date.now()}@careerpilot.test`,
      password: 'QaTest@1234',
      role: 'student',
    })
  });
  const regBody = await reg.json();
  console.log('Register status:', reg.status);
  console.log('Register body:', JSON.stringify(regBody, null, 2));

  // Try admin login
  const adminLogin = await fetch(`${AUTH}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@careerpilot.software', password: 'Admin@1234' })
  });
  const adminBody = await adminLogin.json();
  console.log('\nAdmin login status:', adminLogin.status);
  console.log('Admin login body:', JSON.stringify(adminBody, null, 2));

  // Try common admin passwords
  for (const pass of ['Admin@1234', 'admin@1234', 'Admin123!', 'CareerPilot@2024', 'Mantu@1234']) {
    const r = await fetch(`${AUTH}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@careerpilot.software', password: pass })
    });
    const b = await r.json();
    console.log(`  password=${pass} → ${r.status} ${b.success ? 'SUCCESS token=' + (b.data?.token || b.token || '').slice(0,20) : b.message}`);
  }
}

probe().catch(console.error);
