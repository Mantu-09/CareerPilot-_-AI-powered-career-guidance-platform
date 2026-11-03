/**
 * College Finder — Performance & Load Test Suite (Prompt 13)
 *
 * Targets:
 *   1. Listing & Faceted Search: GET /api/v1/colleges?state=Maharashtra&stream=engineering
 *   2. Typeahead Autocomplete: GET /api/v1/colleges/suggest?q=technology
 *   3. Smart Search & Retrieval: GET /api/v1/colleges/smart-search?q=cse+under+3+lakh
 *
 * Usage:
 *   k6 run perf/k6/college-finder-load.js
 *   k6 run --vus 20 --duration 30s perf/k6/college-finder-load.js
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3001';
const CF_PREFIX = `${BASE_URL}/api/v1/colleges`;

const p95Listing = new Trend('p95_cf_listing_ms');
const p95Suggest = new Trend('p95_cf_suggest_ms');
const p95SmartSearch = new Trend('p95_cf_smart_search_ms');
const errorRate = new Rate('cf_error_rate');

export const options = {
  scenarios: {
    discovery_traffic: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '15s', target: 20 },
        { duration: '30s', target: 20 },
        { duration: '15s', target: 0 },
      ],
      gracefulRampDown: '5s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'], // < 1% error rate
    http_req_duration: ['p(95)<500'], // 95% of all requests under 500ms
    p95_cf_suggest_ms: ['p(95)<150'], // Typeahead under 150ms
    p95_cf_listing_ms: ['p(95)<300'], // Faceted listing under 300ms
    p95_cf_smart_search_ms: ['p(95)<600'], // Smart search under 600ms
  },
};

export default function () {
  const headers = {
    'Accept': 'application/json',
    'User-Agent': 'k6-loadtest-collegefinder/1.0',
  };

  // 1. Suggest Autocomplete Test (Most frequent student interaction)
  {
    const suggestRes = http.get(`${CF_PREFIX}/suggest?q=tech`, { headers });
    p95Suggest.add(suggestRes.timings.duration);
    const passed = check(suggestRes, {
      'suggest status is 200': (r) => r.status === 200,
      'suggest returns suggestions array': (r) => {
        try {
          const body = JSON.parse(r.body);
          return Array.isArray(body.data?.suggestions);
        } catch {
          return false;
        }
      },
    });
    errorRate.add(!passed);
  }

  sleep(0.2);

  // 2. Faceted Listing Search Test (State + Stream + NIRF sorted)
  {
    const listingRes = http.get(`${CF_PREFIX}?state=Maharashtra&stream=engineering&sort=nirf&limit=20`, { headers });
    p95Listing.add(listingRes.timings.duration);
    const passed = check(listingRes, {
      'listing status is 200': (r) => r.status === 200,
      'listing returns pagination and items': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.success && Array.isArray(body.data?.colleges);
        } catch {
          return false;
        }
      },
    });
    errorRate.add(!passed);
  }

  sleep(0.3);

  // 3. Smart Search & Retrieval Test
  {
    const smartRes = http.get(`${CF_PREFIX}/smart-search?q=computer+science+in+delhi`, { headers });
    p95SmartSearch.add(smartRes.timings.duration);
    const passed = check(smartRes, {
      'smart search status is 200': (r) => r.status === 200,
      'smart search returns interpretation': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.success && body.interpretation !== undefined;
        } catch {
          return false;
        }
      },
    });
    errorRate.add(!passed);
  }

  sleep(0.5);
}
