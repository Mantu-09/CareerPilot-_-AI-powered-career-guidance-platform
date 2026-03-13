import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3001';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || '';
const TEST_DURATION = __ENV.TEST_DURATION || '10m';
const TARGET_VUS = Number(__ENV.TARGET_VUS || 200);
const RAMP_UP_DURATION_1 = __ENV.RAMP_UP_DURATION_1 || '2m';
const RAMP_UP_DURATION_2 = __ENV.RAMP_UP_DURATION_2 || '3m';
const RAMP_DOWN_DURATION = __ENV.RAMP_DOWN_DURATION || '2m';

const failedChecks = new Counter('failed_checks');

export const options = {
  scenarios: {
    steady_load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: RAMP_UP_DURATION_1, target: Math.floor(TARGET_VUS * 0.4) },
        { duration: RAMP_UP_DURATION_2, target: Math.floor(TARGET_VUS * 0.7) },
        { duration: TEST_DURATION, target: TARGET_VUS },
        { duration: RAMP_DOWN_DURATION, target: 0 },
      ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<1200', 'p(99)<2500'],
    failed_checks: ['count<1'],
  },
};

function authHeaders() {
  if (!AUTH_TOKEN) return { 'Content-Type': 'application/json' };
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${AUTH_TOKEN}`,
  };
}

export default function () {
  const healthRes = http.get(`${BASE_URL}/health`, { timeout: '10s' });
  const healthOk = check(healthRes, {
    'health status is 200': (r) => r.status === 200,
  });

  if (!healthOk) failedChecks.add(1);

  const profileRes = http.get(`${BASE_URL}/api/v1/auth/profile`, {
    headers: authHeaders(),
    timeout: '10s',
  });

  const profileOk = check(profileRes, {
    'profile status is 200 or 401': (r) => r.status === 200 || r.status === 401,
  });

  if (!profileOk) failedChecks.add(1);

  const forgotRes = http.post(
    `${BASE_URL}/api/v1/auth/forgot-password`,
    JSON.stringify({ email: 'load-evidence@carrierpilot.ai' }),
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: '10s',
    }
  );

  const forgotOk = check(forgotRes, {
    'forgot-password status is 200': (r) => r.status === 200,
  });

  if (!forgotOk) failedChecks.add(1);

  sleep(1);
}

export function handleSummary(data) {
  const p95 = data.metrics.http_req_duration?.values?.['p(95)'];
  const p99 = data.metrics.http_req_duration?.values?.['p(99)'];
  const failedRate = data.metrics.http_req_failed?.values?.rate;

  const formatNumber = (value, digits) =>
    Number.isFinite(value) ? value.toFixed(digits) : 'n/a';

  const summary = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    targetVus: TARGET_VUS,
    testDuration: TEST_DURATION,
    results: {
      p95Ms: Number.isFinite(p95) ? p95 : null,
      p99Ms: Number.isFinite(p99) ? p99 : null,
      failedRequestRate: Number.isFinite(failedRate) ? failedRate : null,
    },
  };

  return {
    'perf/k6/results/production-evidence-summary.json': JSON.stringify(summary, null, 2),
    stdout:
      `\nProduction Evidence Summary\n` +
      `p95: ${formatNumber(p95, 2)} ms\n` +
      `p99: ${formatNumber(p99, 2)} ms\n` +
      `failed request rate: ${formatNumber(failedRate, 4)}\n`,
  };
}
