# Exam Hub & Source Verification Log (AdSense Audit — Nov 2026)

Date logged: 2026-11-27 (UTC) / 2026-11-28 (IST)  
Scope: `frontend/src/content/exams/examHubData.ts` & `frontend/src/content/guides/articles/josaa-round-wise-cutoff-trends.ts`

## 1. Stamp Policy Applied (`Amendment B`)

All 10 exam hubs previously carried `"Verified on 2026-11-26..."` stamps without a backing verification register. Per `Amendment B`:
- Every `sourceNote` in `examHubData.ts` was updated to `"Last updated: 2026-11-27. Source: <official URL>..."` so pages cite the authoritative conducting-body URL and revision date honestly rather than asserting unlogged verification.

## 2. Live HTTP Reachability Check Across Official Conducting-Body Portals (2026-11-27)

| Hub Slug | Official URL Checked | HTTP Status | Observed Title / Check Summary | Notes |
| --- | --- | --- | --- | --- |
| `jee-main` | `https://jeemain.nta.nic.in/` | `200 OK` | `Joint Entrance Examination (Main) \| India` | Live official NTA JEE Main portal reachable. |
| `neet-ug` | `https://neet.nta.nic.in/` | `200 OK` | `NATIONAL ELIGIBILITY CUM ENTRANCE TEST \| NEET \| India` | Live official NTA NEET portal reachable. |
| `gate` | `https://gate2027.iitm.ac.in/important_dates` & `https://gate2027.iitm.ac.in/question_paper_pattern` | `200 OK` | `GATE 2027` (pattern page checked directly) | Official pattern table verified (see §3). |
| `cat` | `https://iimcat.ac.in/` | `200 OK` | `CAT 2026` | Unverified `"Over 1,200 participating business programs"` claim removed (see §3). |
| `upsc-cse` | `https://upsc.gov.in/examination-calendar/` | `200 OK` | `Examination Calendar \| UPSC` | Live official UPSC calendar portal reachable. |
| `jee-advanced` | `https://jeeadv.ac.in/` | `200 OK` | `JEE (Advanced) 2027` | Live official IIT Delhi JEE Advanced portal reachable. |
| `cuet-ug` | `https://cuet.nta.nic.in/` | `200 OK` | `COMMON UNIVERSITY ENTRANCE TEST (CUET-UG) 2025` (with 2026 notices) | Live official NTA CUET-UG portal reachable. |
| `clat` | `https://consortiumofnlus.ac.in/clat-2027/` | `200 OK` | `CLAT 2027: Applications Open, Entrance Exam Date...` | Live Consortium of NLUs portal reachable. |
| `bitsat` | `https://www.bits-pilani.ac.in/admissions/` | `200 OK` | `Admissions - BITS Pilani` | Live official BITS Pilani admissions portal reachable. |
| `wbjee` | `https://wbjeeb.nic.in/wbjee/` | `200 OK` | `WBJEE \| WBJEE BOARD \| India` | Live official WBJEEB portal reachable. |

## 3. Specific Factual Corrections & Primary Source Verifications

1. **GATE (`examHubData.ts`, lines 856–899)**:
   - **Original claim flagged**: `"Guaranteed 28–30 Marks"` (`weightage`) and `"guarantee 25+ marks"` (strategy bullet).
   - **Official check (`https://gate2027.iitm.ac.in/question_paper_pattern`, 200 OK on 2026-11-27)**:
     - Official page states: `"Distribution of Marks in all Papers EXCEPT AR, CY, DA, EY, GE, GG, MA, PH, RA, ST, XH, and XL: General Aptitude: 15 marks, Engineering Mathematics: 13 marks, Subject Questions: 72 marks, Total: 100 marks (**XE includes Engineering Mathematics: 15 marks)"` and `"Distribution of Marks in papers AR, CY, DA, EY, GE, GG, MA, PH, RA, ST, XH, and XL: General Aptitude: 15 marks, Subject Questions: 85 marks"`.
   - **Action taken**: Removed `"Guaranteed 28–30 Marks"` and `"guarantee 25+ marks"` wording (nobody can guarantee an examinee's scored marks); retained accurate paper-pattern breakdown noting `15 Marks General Aptitude across all papers; 13 Marks Engineering Mathematics in standard engineering papers` and qualified `"where applicable in your paper code"`.

2. **CAT (`examHubData.ts`, line 1071)**:
   - **Original claim flagged**: `"Over 1,200 participating business programs across non-IIM management institutes also shortlist via CAT"`.
   - **Official check**: `https://iimcat.ac.in/` does not substantiate `"Over 1,200"` on its landing page.
   - **Action taken**: Reworded without the unverified count to note non-IIM management institutes accept CAT scores alongside the IIMs.

3. **JoSAA Rounds (`frontend/src/content/guides/articles/josaa-round-wise-cutoff-trends.ts`)**:
   - **Finding**: Mixing of recent 5-round JoSAA schedules and older 6-round terminology (`"Round 6"`).
   - **Action taken**: Updated lines 20, 42, 56, 78, and 122 so every section consistently explains `Rounds 1–5 in recent cycles (historically 5–6 rounds)` and `"the previous cycle's final-round closing rank"`.

4. **Remaining Quantitative Claims Needing Periodic Re-verification**:
   - `cuet-ug` (`examHubData.ts:1946`): `"Accepted by over 250 participating higher education institutions nationwide"` — should be checked against the official NTA CUET Participating Universities directory each admission cycle (`https://cuet.nta.nic.in/universities/`).

## 4. `/tools/stream-selector` Eligibility Statement Verifications (2026-11-28)

Checked against official conducting/university portals on `2026-11-28`:

| Claim Area | Official Portal Checked | Verified Rule | Fix Applied to `studyResources.json` (`/tools/stream-selector`) |
| --- | --- | --- | --- |
| **JoSAA (IIT vs NIT+ System)** | `https://josaa.nic.in/` (`https://josaa.nic.in/information-bulletin/`, `200 OK`) | IITs mandate **Physics, Chemistry, and Mathematics (PCM)** in Class 12. NITs, IIITs, IIEST, and GFTIs accept **Physics + Mathematics + any one of Chemistry, Biology, Biotechnology, or Technical Vocational subject**, alongside 75% (65% SC/ST/PwD) or top-20 percentile thresholds. | Split IIT (PCM mandatory) vs NIT+ (flexible 3rd subject) accurately instead of merging JoSAA and BITSAT. |
| **BITSAT** | `https://www.bits-pilani.ac.in/admissions/` & `https://www.bits-pilani.ac.in/bitsat` (`200 OK`) | **B.E. & Integrated M.Sc.:** Physics, Chemistry, and Mathematics mandatory (75% aggregate PCM, 60% per subject) + English proficiency. **B.Pharm.:** Physics, Chemistry, and Biology (or Mathematics). | Separated BITSAT PCM / PCB B.Pharm rule from JoSAA NIT+ vocational rule. |
| **NEET (UG)** | `https://neet.nta.nic.in/public-notices/` & NMC GMER (`200 OK`) | Mandatory Class 12 subjects: **Physics, Chemistry, Biology/Biotechnology, and English** (including permitted additional-subject candidates under updated NMC GMER rules). | Retained accurate mandatory subject list under NMC regulations. |
| **DU `B.Com. (Hons.)` & `B.A. (Hons.) Economics`** | `https://admission.uod.ac.in/?UG-Admissions` (DU UG BOI / CSAS) (`200 OK`) | **`B.A. (Hons.) Economics`:** strictly requires Mathematics / Applied Mathematics (List A Language + Mathematics/Applied Mathematics + 2 subjects, min 1 from List B1). **`B.Com. (Hons.)`:** accepts **either** Mathematics/Applied Mathematics **OR Accountancy/Book Keeping** (List A Language + Maths/Applied Maths OR Accountancy + 2 subjects, min 1 from List B1). | Fixed inaccurate claim that DU `B.Com. (Hons.)` mandates Mathematics. |

## 5. Commit `4ad66c8` CI & Vercel Preview Audit (`https://career-pilot-ai-powered-career-guidance-platform-iql85ufsp.vercel.app`)

Audit timestamp: `2026-11-27T21:08:46Z` (UTC) / `2026-11-28T02:38:46+05:30` (IST)  
Preview `/build-info.json`: `commitSha: 4ad66c81d883f17a9de687f19e8421562a6f11c8`, `commitRef: adsense/eligibility-2026-11`, `buildTime: 2026-11-27T21:02:59.902Z`, `nodeVersion: v26.13.1`, `platform: linux`.

- **Local Verification (`4ad66c8`)**: `20/20` Vitest files (`135/135` tests), `npm run build` (`tsc --noEmit && vite build && npm run build-ssr && node postbuild.js`), `verify-routes.mjs`, `check-links.cjs` (`84` nav/footer/sidebar targets, `140` unique internal hrefs across `512` HTML files), `verify-seo-suite.cjs` (`7/7` checks), `public/sitemap.xml == build/sitemap.xml`, `0` deleted files vs `main`, and Playwright `auth-smoke.spec.ts` (`4/4` Chromium tests against `vite` dev server on `http://127.0.0.1:3000`).
- **GitHub Actions CI (`4ad66c8`, PR #15)**: `verify` (`Frontend SEO`), `playwright` (`cross-browser-evidence`: Chromium, Firefox, WebKit), `Secret Scanning (Gitleaks)`, `Backend Dependency Audit`, `Frontend Dependency Audit`, `Verify No .env Files in Repo`, `Verify DB Safety Gate Coverage`, and `Vercel` deployment all `SUCCESS`. (Companion Backend PR #14 commit `4f74128` also all `SUCCESS`.)
- **6-UA HTTP Audit**: `54/54` sitemap URLs returned `200`, `0` meta/ad failures, `0` manual `<ins>`, `adsbygoogle.js` present on `37` allow-listed routes (min desktop words: `350`), `11/11` sampled alias redirects resolved via 1-hop `301 -> 200`, nonexistent route returned `404` (`1867` bytes). Only `/` differed across 6 UAs (`hashesCount: 2`, `statuses: 200`) due to Vercel's preview-only toolbar script injected for browser UAs (identical application HTML; not cloaking).
- **HTTP `X-Robots-Tag` Header Check**: `3/3` PASS (`/colleges?stream=Engineering`, `/colleges?state=Maharashtra`, `/colleges?city=Delhi` -> `HTTP 200` + `X-Robots-Tag: noindex, follow`).
- **Headless Chromium Audit**: Desktop (`66` URLs) and Mobile Chrome (`29` URLs) recorded `0` hydration errors, `0` page errors, `0` forbidden strings, max Desktop CLS `0.0302`, max Mobile CLS `0.0648`, `0` px mobile overflow, full `<nav>`/`<footer>` chrome on all `65` non-404 routes, `0` non-API console errors (only expected Render 503 CORS/network failures on API-dependent pages and the expected 404 resource log on the 404 route), and `0` manual `<ins class="adsbygoogle">` elements (`runtime_autoads_ins = 1` hidden `.adsbygoogle-noablate` element strictly on the `37` allow-listed routes where Auto Ads runtime script executes).
- **Service Worker & Mocked API/Smoke Audit**: `sw.js` (`2026-11-27-v1`) registered (`activating`, `controlled: true`), kept real 404s as `404` (`bodyIncludesOffline: false`, `bodyIncludes404: true`), served `"You're Offline"` on offline uncached navigation (`200`, `b_offline_uncachedFallbackOk: true`), and served cached `/` offline (`200`, `b_offline_servedCachedRoot: true`). Mocked `API-up` showed live markers cleanly on `12/13` dynamic routes (`noUnavailableBanner: true`, `pageErrors: 0` on `/colleges/transparency`) and `16/16` regression smoke flows passed (including `MentorConnect` on `/colleges/iit-delhi` and Razorpay UPI QR entry without payment completion); simulated `API-down` passed all `13/13` routes with zero forbidden text and zero `<ins>`/`adScripts`. Live production `API-up` remains `NOT VERIFIED` until `2026-12-01`.

## 6. Commit `370b494` Clean-HTML Scan & Full Preview Audit (`https://career-pilot-ai-powered-career-guidance-platform-f3d0qpid3.vercel.app`)

Audit timestamp: `2026-11-27T21:31:01Z` (UTC) / `2026-11-28T03:01:01+05:30` (IST)  
Preview `/build-info.json`: `commitSha: 370b4946733c86a24e9d56c7d4cf588722dcdb4f`, `commitRef: adsense/eligibility-2026-11`, `buildTime: 2026-11-27T21:24:48.009Z`, `nodeVersion: v26.13.1`, `platform: linux`.

- **Built-HTML Hygiene Scan (`515` files in `frontend/build/`)**: `0` hits for `TODO_OWNER`, `<FILL`, `XXXX`, `lorem`, `example.com`, `grievance@careerpilot.in`, visible `placeholder` prose (`60` HTML attribute/Tailwind class matches), unexpected emails, unexpected phone numbers, or non-`SITE_CONFIG` LinkedIn URLs.
- **CI & Local Build (`370b494`)**: `20/20` Vitest files (`135/135` tests), full SSR/postbuild, `verify-routes.mjs`, `check-links.cjs`, `verify-seo-suite.cjs` (`7/7`), `public/sitemap.xml == build/sitemap.xml`, and all GitHub Actions PR #15 checks (`verify`, `playwright` cross-browser, `Security Scan`, `Vercel`) **SUCCESS**.
- **6-UA HTTP, Chromium Desktop (`66`) & Mobile (`29`), SW & Mocked API/Smoke Audit (`f3d0qpid3`)**: `54/54` sitemap URLs HTTP `200`, `0` meta/ad failures, `0` hydration errors, max Desktop CLS `0.0302`, max Mobile CLS `0.0648`, `0` px mobile overflow, `0` manual `<ins class="adsbygoogle">` slots (`37` routes show `1` runtime `.adsbygoogle-noablate` hidden element where Auto Ads loads), `3/3` `X-Robots-Tag: noindex, follow` headers on `/colleges?*`, **`13/13` mocked API-up live markers PASS** (including `/colleges/transparency` after hydrated tab click), **`13/13` simulated API-down PASS**, and **`16/16` smoke flows PASS**. Live production `API-up` remains `NOT VERIFIED` until `2026-12-01`.

