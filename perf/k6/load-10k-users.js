import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3001';
const AI_URL = __ENV.AI_URL || 'http://localhost:3012';
const ASSESSMENT_URL = __ENV.ASSESSMENT_URL || 'http://localhost:3003';
const COUNSELOR_URL = __ENV.COUNSELOR_URL || 'http://localhost:3008';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || '';

const p95Auth = new Trend('p95_auth_ms');
const p95Search = new Trend('p95_search_ms');
const p95Ai = new Trend('p95_ai_ms');
const errorRate = new Rate('custom_error_rate');

export const options = {
  scenarios: {
    auth_and_profile: {
      executor: 'constant-arrival-rate',
      rate: 2500,
      timeUnit: '1s',
      duration: '5m',
      preAllocatedVUs: 500,
      maxVUs: 4000,
      exec: 'authFlow',
    },
    search_traffic: {
      executor: 'constant-arrival-rate',
      rate: 4500,
      timeUnit: '1s',
      duration: '5m',
      preAllocatedVUs: 1000,
      maxVUs: 5000,
      exec: 'searchFlow',
    },
    ai_traffic: {
      executor: 'constant-arrival-rate',
      rate: 2000,
      timeUnit: '1s',
      duration: '5m',
      preAllocatedVUs: 1000,
      maxVUs: 4000,
      exec: 'aiFlow',
    },
    assessment_traffic: {
      executor: 'constant-arrival-rate',
      rate: 1000,
      timeUnit: '1s',
      duration: '5m',
      preAllocatedVUs: 500,
      maxVUs: 3000,
      exec: 'assessmentFlow',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<1200'],
    custom_error_rate: ['rate<0.02'],
  },
};

function authHeaders() {
  return AUTH_TOKEN
    ? { Authorization: `Bearer ${AUTH_TOKEN}`, 'Content-Type': 'application/json' }
    : { 'Content-Type': 'application/json' };
}

export function authFlow() {
  const profileRes = http.get(`${BASE_URL}/api/v1/auth/profile`, {
    headers: authHeaders(),
    timeout: '10s',
  });

  const ok = check(profileRes, {
    'auth/profile status is 200 or 401': (r) => r.status === 200 || r.status === 401,
  });
  errorRate.add(!ok);
  p95Auth.add(profileRes.timings.duration);
  sleep(0.1);
}

export function searchFlow() {
  const payload = JSON.stringify({
    query: 'best engineering colleges in delhi',
    entityTypes: ['college', 'coaching'],
    limit: 10,
    includeAIResponse: false,
  });

  const searchRes = http.post(`${AI_URL}/api/v1/ai/search`, payload, {
    headers: { 'Content-Type': 'application/json' },
    timeout: '15s',
  });

  const ok = check(searchRes, {
    'ai/search status 200': (r) => r.status === 200,
  });
  errorRate.add(!ok);
  p95Search.add(searchRes.timings.duration);
  sleep(0.1);
}

export function aiFlow() {
  const payload = JSON.stringify({
    message: 'Suggest a career path for PCM student interested in robotics',
    sessionId: `load-${__VU}`,
    conversationHistory: [],
  });

  const aiRes = http.post(`${AI_URL}/api/v1/ai/chat`, payload, {
    headers: authHeaders(),
    timeout: '30s',
  });

  const ok = check(aiRes, {
    'ai/chat status 200 or 401': (r) => r.status === 200 || r.status === 401,
  });
  errorRate.add(!ok);
  p95Ai.add(aiRes.timings.duration);
  sleep(0.2);
}

export function assessmentFlow() {
  const startPayload = JSON.stringify({ assessmentType: 'bigfive' });
  const startRes = http.post(`${ASSESSMENT_URL}/api/v1/assessment/start`, startPayload, {
    headers: authHeaders(),
    timeout: '10s',
  });

  const ok = check(startRes, {
    'assessment/start status is 201/200/401': (r) => [200, 201, 401].includes(r.status),
  });
  errorRate.add(!ok);
  sleep(0.1);
}
