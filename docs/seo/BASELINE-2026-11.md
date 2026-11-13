# CareerPilot SEO Sprint Baseline (13 Nov 2026)

**Branch:** `seo/recovery-2026-11`  
**Git Baseline Commit:** `b402fa970a557b633fbea0c36f3fe390592d6088`  
**Timestamp:** 2026-11-13T21:40:00+05:30  

---

## 1. Route Inventory Baseline (Total 98 React Router Routes)
Cataloged in `scratch/extracted_routes.json`.
Public static / hub routes:
- `/`
- `/about`
- `/contact`
- `/privacy-policy`
- `/privacy`
- `/terms`
- `/terms-of-service`
- `/disclaimer`
- `/cookie-policy`
- `/copyright`
- `/dmca`
- `/colleges`
- `/colleges/predictor`
- `/colleges/predictor/methodology`
- `/colleges/counselling`
- `/colleges/data-and-methods`
- `/colleges/transparency`
- `/colleges/management/profile-fit`
- `/colleges/compare`
- `/colleges/shortlist`
- `/colleges/verify`
- `/colleges/advisor`
- `/colleges/:slug`
- `/colleges/state/:state`
- `/colleges/state/:state/:stream`
- `/colleges/counselling/:system`
- `/universities`
- `/jobs`
- `/internships`
- `/careers`
- `/papers`
- `/papers/:category`
- `/exam-calendar`
- `/paper-requests`
- `/guides`
- `/guides/category/:categorySlug`
- `/guides/:slug`
- `/notes`
- `/notes/:slug`
- `/accommodation`
- `/pg`
- `/hostels`
- `/teachers`
- `/home-tutors`
- `/counselors`
- `/coaching`
- `/coaching-institutes`
- `/home-tuition`
- `/feedback`
- `/reviews`
- `/study-planner`
- `/ai-chat`
- `/assessment`
- `/assessment/take`
- `/assessment/results`
- `/rentmate/discover`
- `/rentmate/matches`
- `/rentmate/requests`
- `/rentmate/chat`
- `/rentmate/profile/:id`
- `/rentmate/my-profile`
- `/rentmate/edit-profile`
- `/rentmate/onboarding`
- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/profile`
- `/profile/complete`
- `/settings`
- `/dashboard`
- `/admin/*`
- `/teacher/*`
- `/counselor/*`
- `/pg-owner/*`

---

## 2. Backend API Endpoints Baseline (403 unique endpoints)
Extracted and preserved in `scratch/api_endpoints_baseline.json`.
Services covered:
- `auth-service`
- `ai-service`
- `accommodation-service`
- `notes-service`
- `study-groups-service`

---

## 3. Production Supabase DB Row Counts (Read-Only)
- `users`: 156
- `jobs`: 58
- `papers`: 11
- `cf_colleges`: 71,024
- `cf_rankings`: 543
- `cf_programs`: 0
- `cf_cutoffs`: 0
- `cf_fees`: 0
- `cf_placements`: 0
- `colleges`: 0
- `colleges_v2`: 0
- `teachers`: 0
- `home_tutors`: 1
- `counselor_profiles`: 0
- `coaching_institutes`: 0
- `properties`: 2
- `roommate_profiles`: 6
- `study_groups`: 0

---

## 4. Live URL Status Code Baseline (131 paths audited)
Detailed status codes and SHA-256 byte payload hashes cataloged in `scratch/inventory_audit_results.json`.
Summary: 114 x HTTP 200, 15 x HTTP 404, 14 x HTTP 301 redirects, 0 UA divergence.
Zero-Removal check: No routes, API endpoints, or database tables may be dropped or deleted.
