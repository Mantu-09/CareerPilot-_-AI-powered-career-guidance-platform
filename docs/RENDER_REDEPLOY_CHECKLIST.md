# Render Redeploy Checklist (Auth Route Fix + Load Evidence)

## Goal

Redeploy latest auth-service so these routes exist in production:
- /api/v1/auth/session-status
- /api/v1/auth/forgot-password
- /api/v1/auth/reset-password

Then run load evidence only after route precheck passes.

## 1) Predeploy checks (local)

From repo root:

```powershell
npm run build -w backend/shared
npm run build -w backend/auth-service
```

## 2) Validate Render env keys against blueprint

Run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/render/verify-render-env.ps1 -RenderFile render.yaml -EnvFile backend/.env.example
```

Notes:
- The example file is only a baseline and is expected to miss some production-only keys.
- Treat the script output as the required key inventory from render.yaml.

Critical auth-service production keys to confirm in Render dashboard:
- DB_HOST
- DB_NAME
- DB_USER
- DB_PASSWORD
- JWT_SECRET
- JWT_REFRESH_SECRET
- CORS_ORIGIN
- FRONTEND_URL
- ACCOMMODATION_SERVICE_URL
- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASS
- EMAIL_FROM
- FIREBASE_SERVICE_ACCOUNT_BASE64
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET

## 3) Redeploy sequence

Recommended order:
1. Redeploy careerpilot-auth-service first.
2. Redeploy dependent services that rely on auth validation:
   - careerpilot-assessment-service
   - careerpilot-counselor-service
3. Redeploy remaining services if needed.

## 4) Post-deploy route verification (must pass)

Run:

```powershell
powershell -ExecutionPolicy Bypass -File perf/k6/verify-auth-routes.ps1 -BaseUrl https://careerpilot-apii.onrender.com
```

Expected:
- health => 200
- profile => 200 or 401
- session-status => 200 or 401
- forgot-password => 200

If this step fails, do not run k6 evidence yet.

## 5) Run short smoke load evidence

```powershell
New-Item -ItemType Directory -Path "perf/k6/results" -Force | Out-Null
$env:BASE_URL='https://careerpilot-apii.onrender.com'
$env:TARGET_VUS='5'
$env:RAMP_UP_DURATION_1='10s'
$env:RAMP_UP_DURATION_2='10s'
$env:TEST_DURATION='20s'
$env:RAMP_DOWN_DURATION='10s'
& "C:\Program Files\k6\k6.exe" run perf/k6/production-evidence.js
```

Artifact file:
- perf/k6/results/production-evidence-summary.json

## 6) Run full evidence (release gate)

```powershell
$env:BASE_URL='https://careerpilot-apii.onrender.com'
$env:TARGET_VUS='200'
$env:TEST_DURATION='10m'
Remove-Item Env:RAMP_UP_DURATION_1 -ErrorAction SilentlyContinue
Remove-Item Env:RAMP_UP_DURATION_2 -ErrorAction SilentlyContinue
Remove-Item Env:RAMP_DOWN_DURATION -ErrorAction SilentlyContinue
& "C:\Program Files\k6\k6.exe" run perf/k6/production-evidence.js
```

Pass target:
- failed request rate < 2%
- p95 < 1200 ms
- p99 < 2500 ms

## 7) Optional: remote GitHub workflow evidence

When ready:

```powershell
gh auth login
gh workflow run load-evidence.yml -f base_url=https://careerpilot-apii.onrender.com -f target_vus=200 -f test_duration=10m
```

