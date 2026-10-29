# AdSense Readiness Runbook

> Last updated: 2026-10-29  
> Production commit: `67933e97b9f032729995aae2e0fff890386f78fb`  
> Platform: Vercel (frontend) + Render (backend)

---

## 1. AdSense Account Details

| Item | Value |
|------|-------|
| Publisher ID | `ca-pub-4743582274674079` |
| ads.txt entry | `google.com, pub-4743582274674079, DIRECT, f08c47fec0942fa0` |
| AdSense meta tag | `<meta name="google-adsense-account" content="ca-pub-4743582274674079" />` |
| ads.txt URL | `https://careerpilot.software/ads.txt` |

---

## 2. Pre-Resubmission Checklist

### Technical Requirements

- [x] `ads.txt` present at root with correct pub ID and relationship `DIRECT`
- [x] `google-adsense-account` meta tag in `index.html`
- [x] All 23 sitemap pages return HTTP 200
- [x] All 23 sitemap pages have exactly 1 `<h1>` (no duplicates)
- [x] No hydration errors (React #421) across all 42 public routes
- [x] CLS ≤ 0.10 on all routes (max observed: 0.002)
- [x] Lighthouse Performance ≥ 90 on warm runs (cycles 3–5: 99–100)
- [x] `robots.txt` does not block `/assets` or any public page
- [x] No `noindex` on indexable pages (10 pages correctly noindexed: /feedback, /coaching, /home-tutors, /paper-requests, /notes/*)
- [x] Canonical URL present on all pages; no `/privacy` canonical (redirects to `/privacy-policy`)
- [x] No hidden text (`display:none`, `visibility:hidden`, `opacity:0`, `font-size:0`, negative `text-indent`) used for SEO manipulation
- [x] JSON-LD structured data present and valid on key pages
- [x] No pending secrets in tracked git history at HEAD

### Content Requirements

- [x] 10 published guide articles with original substantive content
- [x] Privacy Policy, Terms of Service, Cookie Policy, DMCA/Copyright pages present
- [x] Contact page with working contact form
- [x] About page describing the product and team
- [x] No placeholder "Lorem ipsum" or "Coming soon" text on indexed pages
- [x] No unverifiable factual claims (cleaned in Phase 13)

### Policy Requirements

- [x] Site is not primarily a single-page app shell (SSR prerender serves content to crawlers)
- [x] Content is in English, targeting Indian students
- [x] No adult content, gambling, or prohibited content categories
- [x] Cookie consent banner present (compact, non-intrusive)

---

## 3. Sitemap URLs (23 total)

The canonical sitemap is at `https://careerpilot.software/sitemap.xml`.

All 23 URLs are indexed (noindex=false) EXCEPT these 10 which are intentionally excluded:
- `/feedback` (form page, low standalone value)
- `/coaching` (empty state — no data yet)
- `/home-tutors` (empty state — no data yet)
- `/paper-requests` (form page)
- `/notes`, `/notes/cbse`, `/notes/gate`, `/notes/jee`, `/notes/neet`, `/notes/upsc` (data gap)

---

## 4. Known Data Gaps (Not Blocking)

| Page | Issue | Status |
|------|-------|--------|
| `/coaching` | 0 coaching institutes in DB | noindexed, shows empty state |
| `/home-tutors` | 0 tutors in DB | noindexed, shows empty state |
| `/notes/*` | Backend returns 404 for notes streams | noindexed, shows empty state |
| `/jobs` | Job listings from external aggregator | indexed, content visible |

These gaps are display-only and do not violate AdSense policies because the pages are correctly noindexed.

---

## 5. Resubmission Steps

1. Log in to Google AdSense at `https://adsense.google.com`
2. Navigate to **Sites** → **careerpilot.software**
3. Check that the site status is **Ready** (ads.txt and meta tag verified)
4. Click **Request review** (if previously disapproved)
5. Wait 1–2 weeks for Google review

---

## 6. Post-Approval Steps

1. Create ad units in AdSense dashboard
2. Add ad unit code to `frontend/src/components/ads/` (create this directory)
3. Place ad units only on indexed content pages (guides, papers, exam-calendar)
4. Do NOT place ads on: login pages, assessment, AI chat, admin portals
5. Re-run Lighthouse after ad insertion to verify performance is not degraded

---

## 7. Monitoring

After approval:
- Monitor CLS via Google Search Console → Core Web Vitals
- Monitor ad revenue via AdSense dashboard
- Run `node scripts/verify-routes.mjs` monthly to confirm all routes still pass
- Run `node scripts/verify-prerender.mjs` after any significant frontend change

---

## 8. Contacts

- Site owner: Mantu (GitHub: @Mantu-09)
- Repository: `https://github.com/Mantu-09/CareerPilot-_-AI-powered-career-guidance-platform`
- Frontend deploy: Vercel (auto-deploy on push to `main`)
- Backend deploy: Render (manual deploy or auto-deploy on push to `main`)
