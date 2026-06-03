/**
 * set-render-env-vars.js
 * ─────────────────────────────────────────────────────────────
 * Automatically sets all required environment variables for the
 * careerpilot-ai-service on Render via the Render REST API.
 *
 * HOW TO USE:
 *   1. Get your Render API key from: https://dashboard.render.com/u/settings#api-keys
 *   2. Run: RENDER_API_KEY=rnd_XXXX node scripts/set-render-env-vars.js
 *
 * The script will:
 *   - Find the careerpilot-ai-service by name
 *   - Set all required env vars (JWT_SECRET, DB_* etc.)
 *   - Trigger a re-deploy automatically
 * ─────────────────────────────────────────────────────────────
 */
const https = require('https');
const readline = require('readline');

const RENDER_API_KEY = process.env.RENDER_API_KEY;
if (!RENDER_API_KEY) {
  console.error('❌  RENDER_API_KEY env var not set.');
  console.error('    Get it from: https://dashboard.render.com/u/settings#api-keys');
  console.error('    Usage: RENDER_API_KEY=rnd_XXXX node scripts/set-render-env-vars.js');
  process.exit(1);
}

// ── Environment variables to set on careerpilot-ai-service ──────────────────
// Values with null mean "read from local .env file" (populated by the script)
const ENV_VARS_TO_SET = {
  // ── Database (Supabase pooler — NOT direct connection)
  DB_HOST:                     'aws-1-ap-south-1.pooler.supabase.com',
  DB_PORT:                     '6543',
  DB_NAME:                     'postgres',
  DB_USER:                     'postgres.auvvadchtgnvgynctfwc',
  DB_PASSWORD:                 null, // from local .env
  DB_SSL:                      'true',
  DB_SSL_REJECT_UNAUTHORIZED:  'false',
  DB_POOL_MAX:                 '5',

  // ── CORS & URLs
  CORS_ORIGIN:                 'https://careerpilot.software',
  FRONTEND_URL:                'https://careerpilot.software',
  AUTH_SERVICE_URL:            null, // from local .env (the render URL)

  // ── Auth (must match auth-service exactly)
  JWT_SECRET:                  null, // from local .env — NEVER hard-code here

  // ── AI / LLM
  GEMINI_API_KEY:              null, // from local .env

  // ── Environment
  NODE_ENV:                    'production',
  AI_SERVICE_PORT:             '3013',
};

// ── Read from local .env for secrets ─────────────────────────────────────────
const fs = require('fs');
const path = require('path');

function readEnvFile() {
  const envPath = path.join(__dirname, '../backend/.env');
  try {
    const content = fs.readFileSync(envPath, 'utf8');
    const result = {};
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (trimmed.startsWith('#') || !trimmed.includes('=')) continue;
      const idx = trimmed.indexOf('=');
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      result[key] = val;
    }
    return result;
  } catch {
    return {};
  }
}

const localEnv = readEnvFile();

// Fill in null values from local .env
for (const key of Object.keys(ENV_VARS_TO_SET)) {
  if (ENV_VARS_TO_SET[key] === null) {
    const val = localEnv[key];
    if (val) {
      ENV_VARS_TO_SET[key] = val;
      console.log(`  📥  ${key} = (loaded from local .env)`);
    } else {
      console.warn(`  ⚠️   ${key} — NOT FOUND in local .env — skipping`);
      delete ENV_VARS_TO_SET[key];
    }
  }
}

// ── Render API helpers ────────────────────────────────────────────────────────
function renderRequest(method, path, body) {
  return new Promise((resolve, reject) => {
    const bodyStr = body ? JSON.stringify(body) : '';
    const opts = {
      hostname: 'api.render.com',
      path,
      method,
      headers: {
        'Authorization': `Bearer ${RENDER_API_KEY}`,
        'Accept':        'application/json',
        'Content-Type':  'application/json',
        ...(body ? { 'Content-Length': Buffer.byteLength(bodyStr) } : {}),
      },
    };
    const req = https.request(opts, (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(bodyStr);
    req.end();
  });
}

async function getServices() {
  const r = await renderRequest('GET', '/v1/services?limit=50');
  if (r.status !== 200) throw new Error(`Failed to list services: ${r.status} ${JSON.stringify(r.data)}`);
  return r.data;
}

async function updateEnvVars(serviceId, vars) {
  // Render API: PUT /v1/services/:id/env-vars — replaces ALL env vars
  // Use PATCH-style: first GET existing, then merge, then PUT
  const getR = await renderRequest('GET', `/v1/services/${serviceId}/env-vars`);
  if (getR.status !== 200) throw new Error('Failed to get existing env vars: ' + JSON.stringify(getR.data));

  const existing = getR.data;
  const existingMap = {};
  for (const v of existing) {
    existingMap[v.key] = v.value;
  }

  // Merge: existing + new (new wins)
  const merged = { ...existingMap };
  for (const [k, v] of Object.entries(vars)) {
    merged[k] = v;
  }

  const envVarArray = Object.entries(merged).map(([key, value]) => ({ key, value }));
  const putR = await renderRequest('PUT', `/v1/services/${serviceId}/env-vars`, envVarArray);
  if (putR.status !== 200) throw new Error('Failed to update env vars: ' + JSON.stringify(putR.data));
  return putR.data;
}

async function triggerDeploy(serviceId) {
  const r = await renderRequest('POST', `/v1/services/${serviceId}/deploys`, { clearCache: false });
  if (r.status !== 201) throw new Error('Failed to trigger deploy: ' + JSON.stringify(r.data));
  return r.data;
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n🚀  Render Environment Variables Updater');
  console.log('='.repeat(50));

  // 1. List all services
  console.log('\n📋  Fetching Render services...');
  const services = await getServices();

  // 2. Find careerpilot-ai-service
  const aiService = services.find(s => 
    s.service?.name === 'careerpilot-ai-service' ||
    s.service?.slug?.includes('ai-service')
  );
  
  if (!aiService) {
    console.log('\nAvailable services:');
    services.forEach(s => console.log(' -', s.service?.name, '(' + s.service?.id + ')'));
    throw new Error('careerpilot-ai-service not found. Check service names above.');
  }

  const serviceId = aiService.service.id;
  const serviceName = aiService.service.name;
  console.log(`\n✅  Found service: ${serviceName} (ID: ${serviceId})`);

  // 3. Set env vars
  console.log('\n📝  Setting environment variables...');
  const keys = Object.keys(ENV_VARS_TO_SET);
  console.log(`    Setting ${keys.length} variables: ${keys.join(', ')}`);

  await updateEnvVars(serviceId, ENV_VARS_TO_SET);
  console.log('✅  Environment variables updated successfully!');

  // 4. Trigger re-deploy
  console.log('\n🔄  Triggering re-deploy...');
  const deploy = await triggerDeploy(serviceId);
  console.log(`✅  Deploy triggered! ID: ${deploy.id}`);
  console.log(`    Watch at: https://dashboard.render.com/web/${serviceId}/deploys/${deploy.id}`);

  console.log('\n' + '='.repeat(50));
  console.log('🎉  Done! Monitor the deploy in your Render dashboard.');
  console.log('    All services should show "Live" within 5-8 minutes.');
  console.log('='.repeat(50));
}

main().catch(err => {
  console.error('\n❌  Error:', err.message);
  process.exit(1);
});
