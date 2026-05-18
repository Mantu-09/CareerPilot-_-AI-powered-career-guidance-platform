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
## 1b) Domain cutover plan


Use these values for the new custom-domain setup:

- Frontend public domain: `https://careerpilot.software`
- Backend API domain: `https://api.careerpilot.software`
- Auth password-reset links: `https://careerpilot.software`
- Backend CORS allowlist: `https://careerpilot.software,http://localhost:3000`

Safe order:

1. Add `careerpilot.software` to the frontend host provider and confirm the site serves correctly.
2. Add `api.careerpilot.software` to the backend host provider and confirm the backend health route still responds.
3. Update the production env vars in the frontend host so `REACT_APP_API_URL` and service URLs point at `https://api.careerpilot.software`.
4. Update Render env vars for auth-service so `FRONTEND_URL` and `CORS_ORIGIN` stay on `https://careerpilot.software`.
5. Only after both domains resolve, roll out the production deploy.

If the backend API subdomain is not live yet, keep the existing Render host in production until DNS and hosting are in place.

### Dashboard values

Vercel frontend project:
- Custom domain: `careerpilot.software`
- Production env `REACT_APP_API_URL`: `https://api.careerpilot.software`
- Production env `REACT_APP_AUTH_API_URL`: `https://api.careerpilot.software/api/v1/auth`
- Production env `REACT_APP_ACCOMMODATION_API_URL`: `https://api.careerpilot.software/api/v1/accommodation`
- Production env `REACT_APP_COLLEGE_API_URL`: `https://api.careerpilot.software/api/v1/colleges`
- Production env `REACT_APP_TEACHER_API_URL`: `https://api.careerpilot.software/api/v1/teachers`
- Production env `REACT_APP_CHATBOT_API_URL`: `https://api.careerpilot.software/api/v1/chat`

Render auth-service:
- Custom domain or public URL: the existing Render service host until you add a custom backend domain
- `FRONTEND_URL`: `https://careerpilot.software`
- `CORS_ORIGIN`: `https://careerpilot.software`

Render other backend services:
- Keep `CORS_ORIGIN` including `https://careerpilot.software` and the local dev origin as needed
- Do not change the current Render service host values until the backend custom domain is live and responding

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

---

## ⚠️ Incident Record — 2026-05-17: JWT_SECRET missing on accommodation-service

### Symptom
All RentMate protected endpoints returned **`500 — Server configuration error`**
immediately after the first production deploy of PR #2.

Affected routes:
```
POST /api/v1/accommodation/connections/request           → 500
GET  /api/v1/accommodation/connections/requests/received → 500
POST /api/v1/accommodation/chat/conversations            → 500
POST /api/v1/accommodation/safety/block/:id              → 500
GET  /api/v1/accommodation/notifications                 → 500
```

Unaffected: `/health`, `/roommates/profile`, `/listings` (no auth middleware).

### Root cause
`JWT_SECRET` was **not declared** in the `careerpilot-accommodation-service` block
in `render.yaml`, so it was never set in the Render dashboard.

**Render never loads `.env` files — they exist only for local development.**
`process.env.JWT_SECRET` was `undefined` on the live server, causing
`jsonwebtoken.verify()` to throw synchronously inside the auth middleware,
before any HTTP response could be written (resulting in 500, not 401/403).

### Why only accommodation-service was affected
The RentMate feature module (PR #2) introduced JWT verification into
accommodation-service for the first time via `src/middleware/auth.middleware.ts`.
All other services already had `JWT_SECRET` in `render.yaml`. The accommodation-service
block was originally added without it because it didn't verify tokens until now.

### Fix
1. Added `JWT_SECRET` in Render dashboard → accommodation-service → Environment
2. Clicked **Save, rebuild, and deploy**
3. Service restarted (uptime = 31s confirmed fresh deploy)
4. Updated `render.yaml` to include `- key: JWT_SECRET` / `sync: false`

### Verification after fix
17/17 production smoke tests passed (register → connect → accept → chat → block → Socket.io).

---

## JWT_SECRET Synchronization Rule

> **Every service that calls `jwt.verify()` MUST have `JWT_SECRET` set in Render.**
> The value must be **identical** across all services — tokens are issued by
> `auth-service` and verified everywhere else.
> **`.env` files are never loaded by Render. Dashboard env vars are the only source.**

| Service | Issues JWTs | Verifies JWTs | Must have `JWT_SECRET` in Render |
|---------|:-----------:|:-------------:|:--------------------------------:|
| auth-service | ✅ | ✅ | ✅ |
| accommodation-service | ❌ | ✅ (RentMate) | ✅ **← was missing, caused incident** |
| assessment-service | ❌ | ✅ | ✅ |
| counselor-service | ❌ | ✅ | ✅ |
| teacher-service | ❌ | ✅ | ✅ |
| ai-service | ❌ | ✅ | ✅ |

**Checklist when adding JWT auth middleware to any service:**
- [ ] Add `- key: JWT_SECRET` / `sync: false` to that service's block in `render.yaml`
- [ ] Set the matching value in Render dashboard before deploying
- [ ] Confirm the value is identical to auth-service's value (no trailing spaces/newlines)

---

## RentMate-Specific Deploy Steps

Run **in this exact order** when deploying RentMate to a fresh environment:

### Step 1 — SQL migration on Supabase (BEFORE merging)
```sql
-- Run: backend/database/rentmate-enhanced-migration.sql
-- Verify:
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'connection_requests','conversations','messages',
    'user_blocks','user_reports','notifications'
  );
-- Expected: 6 rows. Stop if any are missing.
```

### Step 2 — Render env vars for accommodation-service
```
JWT_SECRET                  = <exactly matches auth-service value>
DB_HOST / DB_USER / DB_PASSWORD / DB_NAME = <Supabase values>
DB_SSL                      = true
DB_SSL_REJECT_UNAUTHORIZED  = false
PORT                        = 3009
CORS_ORIGIN                 = https://careerpilot.software
NODE_ENV                    = production
```

### Step 3 — Confirm Render startup logs
```
✅ Accommodation Service: Database connected successfully
📊 Accommodation Service: Models synchronized
🏠 Accommodation Service running on port 3009 [production]
⚡ Socket.io real-time notifications active
```

### Step 4 — Run smoke test
```powershell
node backend/test-production-smoke.js
# Expected: Passed: 17   Failed: 0
```
