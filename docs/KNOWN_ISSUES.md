# Known Issues — Post-AdSense Work

Items to address in subsequent development cycles following the Google AdSense review decision. None of these items block the current AdSense resubmission.

---

## 1. Jobs Deadline Logic Client/Server Time-Dependency
- **File:** `frontend/src/pages/JobsPage.tsx`
- **Functions:** `getDeadlineInfo()` (line 390) and `isJobClosed()` (line 412)
- **Issue:** Both functions call `new Date()` directly during React render rather than inside a mounted lifecycle or `useEffect`. While server prerender and client hydration currently pass because `/jobs` wraps listings inside a `data-dynamic-region` guard, client-side clocks drifting past deadlines relative to build-time HTML can trigger React hydration warnings (#418).
- **Remediation:** Implement a `useMounted()` guard pattern so that deadline urgency text and closed states are evaluated strictly on the client after mount, or render a static placeholder during initial SSR.

## 2. Unknown `/notes/<slug>` Route Returns HTTP 200 (Soft 404)
- **File:** `vercel.json`, `frontend/src/routes`
- **Issue:** Deep links to non-existent notes categories (e.g., `/notes/fake-slug-xyz`) serve the SPA shell with an HTTP 200 OK status instead of a true HTTP 404.
- **Remediation:** Add route-level server rewrites or static prerender 404 handling matching the pattern already used for `/papers/*`. (Note: all `/notes/*` subroutes are currently tagged `noindex` and excluded from `sitemap.xml`, so search crawlers do not index soft-404 routes).

## 3. Notes Frontend Endpoint vs. Backend Route Alignment
- **File:** `frontend/src/services/notesApi.ts` vs `backend/notes-service/src/routes/notes.routes.ts`
- **Issue:** The frontend notes service queries category/stream endpoints that diverge slightly from the unified backend service router path structure (`/api/notes/streams/:slug`).
- **Remediation:** Align API paths across frontend service and backend route declarations to avoid fallback mock routing.

## 4. Coaching Institutes Database Table Migration
- **File:** `docs/migrations/coaching_institutes.sql`
- **Issue:** The `coaching_institutes` SQL migration has not yet been applied to the live production database.
- **Remediation:** Apply `docs/migrations/coaching_institutes.sql` in production Supabase before releasing the public coaching institute directory.

## 5. Content Checker Script TypeScript Parsing
- **File:** `scripts/check-content.mjs`
- **Issue:** `check-content.mjs` was originally designed to parse guide article TypeScript source files with basic regular expressions rather than analyzing the final prerendered or built HTML output. Because article files use complex multiline syntax and object representations, the regex parser fails on word count extraction.
- **Remediation:** Retain the upgraded HTML-based DOM analyzer script in `scripts/check-content.mjs` that inspects built HTML (`frontend/build/guides/*/index.html`) or live URLs.

## 6. Google Maps Platform API Key Rotation
- **File:** `frontend/src/pages/AccommodationPage.tsx` / `frontend/src/components/Map.tsx`
- **Issue:** Client-facing Google Maps Platform API key should undergo standard post-launch key restriction and rotation in Google Cloud Console.
- **Remediation:** Rotate the current API key, verify HTTP referer restrictions (`https://careerpilot.software/*`), and restrict API usage strictly to Maps JavaScript API and Places API.
