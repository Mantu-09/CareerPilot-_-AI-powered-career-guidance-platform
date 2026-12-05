# CareerPilot — GSC & Technical SEO Regression Test Report

## 1. Automated Verification Summary

| Suite / Command | Scope | Outcome | Details |
|---|---|---|---|
| `cd frontend && npx tsc --noEmit` | Full TypeScript type check across frontend (`src/` + `.d.mts` declarations) | **PASS** (exit `0`) | Zero TypeScript errors |
| `cd frontend && npx vitest run --reporter=dot` | All frontend unit & integration test suites (`30` test files) | **PASS** (`30/30` files, `184/184` tests, `0` failed, `0` skipped) | Includes Phase 1 + Phase 2 checks in `GscIndexingRemediation.test.tsx` (CTR metadata length, CUET-UG 13/23/1 factuality, unknown career fallback) + all existing AdSense, Predictor, API, and Internal Linking suites |
| `cd backend/accommodation-service && npx tsx --test src/__tests__/r1Accommodation.test.ts` | Backend accommodation PII & public whitelisting offline suite | **PASS** (`4/4` tests, `0` failed, `0` skipped) | Confirms zero PII leaks and backend untouched |
| `cd frontend && npm run build:nocheck` | Vite client build + SSR bundle + `postbuild.js` + `sitemap-hygiene.cjs` | **PASS** (exit `0`) | Built `54` sitemap URLs (`12` guides + `3` category hubs + `1` hub SSR), `252`+ state/stream shells, `393` snapshot college shells (`0` promoted for discovery) |
| `cd frontend && node scripts/verify-seo-suite.cjs` | 7-part static SEO & build audit | **PASS** (`7/7` checks, `54/54` sitemap URLs) | Verified `54/54` `title<=65`, `desc<=155`, `h1=1`, `canonical=self`, unique titles, `>=150` `#root` words, `0` `Event`/`JobPosting` schemas across `760` scanned HTML files, `38` single-hop redirects |
| `node .../verify_local_playwright.mjs` | Real Chromium Playwright + local Node Vercel-emulation HTTP server | **PASS** (`135/135` assertions, `blockedAdRequests=0`) | Verified HTTP `301`s, HTTP `404`s without canonical, all `8` historical GSC 404s now `200`, `/colleges` vs `/colleges?stream=Engineering` header/HTML/AdSense parity, CTR routes, `/ai-chat`, `/sitemap.xml` (`54`), hydrated DOM single tags, SPA navigation, hard reload, and Back/Forward history transitions |
| `node .../verify_vercel_preview.mjs` | Live Vercel Preview (`https://career-pilot-ai-powered-career-guidance-platform-ed2zg5ny7.vercel.app`) | **PASS** (`107/107` assertions, `54/54` sitemap URLs, `blockedAdRequests=0`) | Verified all `54` sitemap URLs, `7` `301` redirects, all `8` historical 404s, real upstream Supabase dynamic college profiles (`/colleges/gargi-college`, `/colleges/daulat-ram-college`) + `404` on bogus slug, `/notes/engineeringcse` + `404` bogus, `/colleges?stream=Engineering` header/AdSense stripping, CUET-UG `13/23/1` copy, consent/16+ safeguards, interactive search, and auth redirects |

---

## 2. Key Behavioral Checks Verified in Chromium & HTTP Emulator

1. **Wildcard Precedence (`/papers/jee-main-2024` vs `/papers/jee-advanced-2024` vs `/papers/cat`)**:
   - `/papers/jee-main-2024` renders in both raw HTML and hydrated DOM with `https://careerpilot.software/papers/jee-main-2024` canonical, `index, follow`, `Article` + `BreadcrumbList` JSON-LD, surviving SPA click navigation and full page reload.
   - `/papers/jee-advanced-2024`, `gate-cs-2025`, `upsc-prelims-2025`, `neet-ug-2025`, and dynamic category pages (`/papers/cat`) remain `noindex, follow` in both raw HTML and hydrated DOM.
2. **Clean Guide Category Slugs & Legacy 301 Redirects**:
   - `/guides/category/college%20selection`, `/guides/category/choosing%20a%20stream%20and%20career`, and `/guides/category/job%20search%20%26%20career%20launch` return HTTP `301` pointing to `/guides/category/college-selection`, `/choosing-a-stream-and-career`, and `/job-search-and-career-launch` respectively.
   - Navigating `/guides` -> `/guides/category/job-search-and-career-launch` -> `goBack()` -> `goForward()` updates `document.title`, canonical (`1` tag), and `robots` (`noindex, follow` on category, `index, follow` on `/guides`) accurately.
3. **Single Authoritative Head Tags**:
   - Across all `13` routes tested in Playwright (`/` through `/login`), `head link[rel="canonical"]` count `= 1`, `meta[name="robots"]` count `= 1`, `meta[name="description"]` count `= 1`, and `h1` count `= 1`.
   - `google-site-verification`, `msvalidate.01`, and `google-adsense-account` (on allow-listed routes) are preserved intact in unit & Playwright checks.
4. **404s, Dynamic Shells & State Listings**:
   - `/non-existent-route-xyz`, `/notes/bogus-stream-999`, and `/colleges/state/atlantis` return HTTP `404` with zero `<link rel="canonical">`.
   - `/colleges/indian-institute-of-technology-bombay` (via `api/college-profile.mjs`) returns `200` with `https://careerpilot.software/colleges/indian-institute-of-technology-bombay` self-canonical and `X-Robots-Tag: noindex, follow`.
5. **Internal Linking & Filtered Colleges**:
   - `/colleges` returns HTTP `200`, indexable; `/colleges?stream=Engineering` returns HTTP `200` with `X-Robots-Tag: noindex, follow`, HTML `<meta name="robots" content="noindex, follow" />`, and zero AdSense script/meta tags.
   - All `12` guides in `build/` now have `5`–`11` inbound static HTML links, and `/papers/jee-main-2024` has `>= 2` inbound static HTML links.

---

## 3. Scope Limitations Clearly Noted
- Local API checks for `college-profile.mjs` and `notes-stream.mjs` used mocked `fetch()` responses because live network/Vercel edge + database daemon are external to local offline execution.
- Live production domain (`https://careerpilot.software`) still reflects baseline commit `b7ed5fb5488030a7cf1f32f447290fdd9d9ae5bc` until owner authorizes deployment.
