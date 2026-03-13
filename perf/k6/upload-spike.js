import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3001';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || '';

export const options = {
  scenarios: {
    upload_spike: {
      executor: 'ramping-arrival-rate',
      startRate: 10,
      timeUnit: '1s',
      preAllocatedVUs: 50,
      maxVUs: 1000,
      stages: [
        { target: 100, duration: '1m' },
        { target: 500, duration: '2m' },
        { target: 800, duration: '2m' },
        { target: 0, duration: '30s' },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2500'],
  },
};

function buildBody() {
  const imageBytes = new Uint8Array(128 * 1024);
  const form = {
    image: http.file(imageBytes, 'load-test.jpg', 'image/jpeg'),
    folder: 'misc',
  };
  return form;
}

export default function () {
  const res = http.post(`${BASE_URL}/api/v1/upload/image`, buildBody(), {
    headers: AUTH_TOKEN ? { Authorization: `Bearer ${AUTH_TOKEN}` } : {},
    timeout: '20s',
  });

  check(res, {
    'upload status is 200/401/429': (r) => [200, 401, 429].includes(r.status),
  });

  sleep(0.2);
}
