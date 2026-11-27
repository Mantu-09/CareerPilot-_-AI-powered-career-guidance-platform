# CareerPilot AdSense Gating & Placement Plan (`P1`)

## 1. Default Safe State (`ADS_ENABLED = false`)

Until site approval and post-Dec-1 production verification (`API up`) are complete:
- `ADS_ENABLED` / `VITE_ADS_ENABLED` defaults to **`false`** (`frontend/src/seo/adAllowList.ts`, `frontend/src/components/ads/AdUnit.tsx`, `frontend/src/components/ads/AdBanner.tsx`).
- **Zero `<ins class="adsbygoogle">` ad slots** render anywhere in the application (`AdUnit` returns `null`, `AdBanner` placeholder promo / Unsplash card removed).
- **Zero `.ad-*-placeholder` CSS rules** remain in `frontend/index.html` or `frontend/public/index.html`.
- `<meta name="google-adsense-account" content="ca-pub-4743582274674079">` and `/ads.txt` remain intact on public pages for AdSense ownership verification and are **stripped** from `noindex` / `spa-noindex.html` shells during `postbuild.js`.

## 2. `adsbygoogle.js` Loader Allow-List (`Amendment A`)

- `frontend/index.html` no longer loads `adsbygoogle.js` or `loadAdSense()` globally.
- During `frontend/postbuild.js` (`buildRouteHtml` and `buildGuideHtml`), `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4743582274674079" crossorigin="anonymous"></script>` is injected **strictly** when:
  1. The route is **NOT** `noindex` (`!effectiveNoindex`), **AND**
  2. `isAdAllowedPath(route.path)` returns `true` (`frontend/src/seo/adAllowList.shared.mjs`).
- **Allow-listed content templates** (`>= 300` unique main words, original editorial/reference content):
  - Home (`/`) & Exam Hub directory (`/exam-calendar`)
  - All 10 editorial Exam Hubs (`/exams/{jee-main,neet-ug,gate,cat,upsc-cse,jee-advanced,cuet-ug,clat,bitsat,wbjee}`)
  - All 6 Career Hubs (`/careers/{software-engineer,data-scientist-ai-ml,civil-services-upsc,chartered-accountant,doctor-medical,corporate-lawyer}`)
  - Guides index (`/guides`), guide category pages (`/guides/category/*`), and all 10 Guide Articles (`/guides/*`)
  - Static curriculum hubs (`/papers`, `/papers/{jee-main,neet,upsc,gate,cat,cuet,clat,ssc,school,college,competitive}`, `/notes`, `/career-roadmaps`, `/tools/rank-predictor`, `/tools/stream-selector`)
  - Trust & methodology hubs with >=300 unique words (`/about`, `/colleges/predictor/methodology`)
- **Explicitly Excluded (`isAdAllowedPath === false`)**:
  - Auth/user/admin routes: `/login`, `/signin`, `/register`, `/dashboard`, `/profile`, `/settings`, `/admin*`, `/auth*`, `/rentmate*`
  - Error/fallback/noindex/utility/governance routes: `/404`, `/offline.html`, `/feedback`, `/paper-requests`, `/notes/upload`, 4 third-party paper-detail routes (`/papers/jee-advanced-2024`, `/papers/gate-cs-2025`, `/papers/upsc-prelims-2025`, `/papers/neet-ug-2025`), governance/alias pages (`/methodology`, `/editorial-policy`, `/corrections`, `/colleges/transparency`, `/colleges/data-and-methods`), and any URL with query parameters (`?category=...`, `?stream=...`, etc.).
  - API-dependent feed/listing routes while backend API is degraded/unverified (`/colleges*` live directory/tool shells, `/jobs`, `/coaching`, `/teachers`, `/counselors`, `/home-tutors`, `/accommodation`, `/ai-chat`).
- **Unit test**: `frontend/src/seo/__tests__/adAllowList.test.ts` enforces `ADS_ENABLED === false` default and boundary behavior across allow-listed, auth, query-string, and `noindex` URLs.

## 3. Consent Mode v2 Ordering (`index.html` & `CookieConsentBanner.tsx`)

1. Non-EEA global baseline runs first (`ad_storage: 'granted'`, `ad_user_data: 'granted'`, `ad_personalization: 'granted'`, `analytics_storage: 'granted'`).
2. Regional EEA/UK/CH override runs **second** with `region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']` defaulting all four signals to `'denied'` (`wait_for_update: 500`).
3. Saved user preference from `localStorage` (`cookie_consent`) applies third if present; clicking Accept/Reject in `CookieConsentBanner.tsx` calls `window.gtag('consent', 'update', ...)`.
4. `gtag/js?id=G-JLVK48L3X8` loads only when EEA consent isn't denied or after explicit user grant.

## 4. Post-Approval Future Ad Slot Rules

Once approved and `VITE_ADS_ENABLED=true` is explicitly activated:
- Render `<AdUnit>` only inside `<AdAllowedLayout>` / pages verified in `adAllowList`.
- Maintain clear separation from navigation buttons and interactive controls (`min-height` reservation or fixed aspect container to keep `CLS < 0.05`).
- Enforce max 1 in-article unit per ~700 words on long-form guides/exam hubs; zero sticky overlays overlapping mobile viewport content.
