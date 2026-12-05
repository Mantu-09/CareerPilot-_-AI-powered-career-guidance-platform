# CareerPilot — AdSense Remediation & Compliance Verification

## Verification Outcome: **PASS — Zero AdSense Regressions Introduced**

CareerPilot is currently undergoing Google AdSense approval review. Every SEO remediation change was audited against the `32`-page monetization boundary, Consent Mode v2 + IAB TCF v2.3, minor protection, `ads.txt`, and verification requirements.

---

## 1. Non-Negotiable Preservation Checklist

| Control | Baseline Requirement | Post-Fix Verified State | Verification Source |
|---|---|---|---|
| **Allow-list Size (`adAllowList.shared.mjs`)** | Exactly `32` editorial pages (`/` + `/guides` + `/career-roadmaps` + `/papers/jee-main-2024` + `10` exams + `6` careers + `12` guides) | **Preserved (`32` pages, 0 added)** | `GscIndexingRemediation.test.tsx`, `AdSenseRemediationFixes.test.tsx` |
| **Gated `REVERSIBLE_NOINDEX_FLAGS`** | `7` flags all `true` (`4` paper guides + `/paper-requests` + `/feedback` + `/colleges/data-and-methods`) | **Preserved (all `7` remain `true`)** | `noindexOverrides.test.ts`, `GscIndexingRemediation.test.tsx` |
| **Filtered & Non-Ad Routes Isolation** | Zero `adsbygoogle.js` / `google-adsense-account` on `/colleges?*`, `/guides/category/*`, `/privacy-policy`, `/about`, auth, dashboards, `404`, and all `noindex` routes | **Verified `0` AdSense tags** (plus fixed `/colleges?stream=Engineering` raw HTML leak via `_prerendered/colleges-noindex.html`) | `pw_result.json` (`blockedAdRequests=0`), `postbuild.js` |
| **SPA AdSense Teardown** | Transitioning from an ad-allowed route to a non-ad route immediately tears down Auto Ads / pauses requests | **Preserved** in `SEORouter.tsx` (`__careerpilotTeardownAdSense`) | `SEORouter.tsx` |
| **Verification Meta Tags** | Preserve `google-site-verification`, `msvalidate.01`, `google-adsense-account` (on allow-listed routes), and `public/ads.txt` | **Verified intact** (SEORouter cleanup selector excludes verification & AdSense metas) | `GscIndexingRemediation.test.tsx` P0-3 |
| **Consent Mode v2, TCF v2.3 & Minor `16+` Gate** | Zero modifications to CMP (`CookieConsentBanner`), consent defaults, `analytics.ts`, or `AssessmentPage` / `ContactPage` | **Untouched & Passing** | `AdSenseRemediationFixes.test.tsx`, `AgeWordingConsistency.test.tsx` |
| **AdSense Application** | Do NOT auto-resubmit or expand monetization during review | **Respected** (`CF_INDEX_COLLEGES=false`, sitemap remains `54` URLs) | `postbuild.js`, `GscIndexingRemediation.test.tsx` |

---

## 2. How P2-1 Actually *Improved* AdSense Compliance
- **Before fix**: `/colleges?stream=Engineering` (a filtered search query page excluded from `adAllowList`) was served by `build/colleges/index.html`, which included AdSense meta/script tags for clean `/colleges` despite Vercel returning `X-Robots-Tag: noindex, follow`.
- **After fix**: Moving `/colleges` to `_prerendered/colleges.html` + `_prerendered/colleges-noindex.html` guarantees that query-filtered `/colleges?*` serves `_prerendered/colleges-noindex.html` with `stripAdsenseScripts` and `google-adsense-account` stripped in raw HTML as well as in runtime JS.
