# k6 Load Testing

## Prerequisites

- Install k6: https://k6.io/docs/get-started/installation/
- Start backend services.
- Set a valid auth token for protected APIs.

## 10,000 Concurrent-User Mix

```bash
k6 run perf/k6/load-10k-users.js \
  -e BASE_URL=http://localhost:3001 \
  -e AI_URL=http://localhost:3012 \
  -e ASSESSMENT_URL=http://localhost:3003 \
  -e COUNSELOR_URL=http://localhost:3008 \
  -e AUTH_TOKEN="<jwt>"
```

## Upload Spike Test

```bash
k6 run perf/k6/upload-spike.js \
  -e BASE_URL=http://localhost:3001 \
  -e AUTH_TOKEN="<jwt>"
```

## Production Evidence Test

Before running the production evidence test, verify the target host has the required auth routes deployed:

```powershell
powershell -ExecutionPolicy Bypass -File perf/k6/verify-auth-routes.ps1 -BaseUrl https://your-auth-service.example.com
```

If this precheck fails with route-not-found on `/api/v1/auth/session-status` or `/api/v1/auth/forgot-password`, deploy the latest auth-service build first.

```bash
k6 run perf/k6/production-evidence.js \
  -e BASE_URL=https://your-auth-service.example.com \
  -e TARGET_VUS=200 \
  -e TEST_DURATION=10m \
  -e AUTH_TOKEN="<jwt_optional>"
```

Result file:

- `perf/k6/results/production-evidence-summary.json`

## Recommended test phases

1. Warmup: 5-10 minutes at 20% target traffic.
2. Steady: 30 minutes at full target traffic.
3. Spike: 2-5 minutes at 1.5x normal peak.
4. Soak: 2-4 hours at 60-70% peak.

## Core pass/fail SLOs

- p95 latency < 1.2s for standard APIs.
- p99 latency < 2.5s.
- error rate < 2%.
- zero process crashes/restarts.
