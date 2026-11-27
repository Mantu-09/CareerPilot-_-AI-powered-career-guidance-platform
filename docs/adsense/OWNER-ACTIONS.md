# Owner Actions & Decisions (`TODO_OWNER`)

Decisions confirmed by the site owner are applied across the codebase (`DONE`) and remaining production/account actions are tracked below as `OPEN`.

## 1. Confirmed Owner Decisions (`DONE`)

| ID | Area | Confirmed Value / Status | Where Applied |
| --- | --- | --- | --- |
| `TODO_OWNER-01` | Primary / Grievance Email (**DONE**) | `mantu@careerpilot.software` (aliases `support@`, `privacy@`, `billing@`, `security@`, `legal@` retained provisionally until mailbox tests confirm delivery; see open `TODO_OWNER-01b`) | `frontend/src/config/siteConfig.ts`, legal/trust pages, `postbuild.js` |
| `TODO_OWNER-02` | Public Phone Number (**DONE**) | **KEEP** `+91 7366832058` | `siteConfig.ts`, `/contact`, `/disclaimer`, `postbuild.js` |
| `TODO_OWNER-03` | Canonical LinkedIn Profile (**DONE**) | `https://www.linkedin.com/in/mantu-kumar2004/` | `siteConfig.ts`, `/about`, `/contact`, `/` (`HomePage.tsx`), Footer |
| `TODO_OWNER-04` | Legal Entity & Address (**DONE**) | `CareerPilot, operated by Mantu Kumar (Sole Proprietor)`, Near Lovely Professional University, Phagwara, Punjab 144411, India | `siteConfig.ts`, `/about`, `/contact`, `/privacy-policy`, `/terms`, `/copyright`, `postbuild.js` |
| `TODO_OWNER-10` | Uniform Response-Time Wording (**DONE**) | `"We aim to acknowledge reports and requests within 3 business days."` (no resolution-time promise) | `/contact`, `/privacy-policy`, `/privacy`, `/editorial-policy`, `/copyright`, `/corrections`, `/press`, `/colleges/transparency`, `/colleges/verify`, `postbuild.js` |

## 2. Open Owner & Post-Dec-1 Production Actions (`OPEN`)

| ID | Area | Current State | Action Required by Owner |
| --- | --- | --- | --- |
| `TODO_OWNER-01b` | Email Alias Mailbox Tests (**OPEN**) | `support@`, `privacy@`, `billing@`, `security@`, and `legal@careerpilot.software` remain displayed on specific legal/policy/XML files while primary contact uses `mantu@careerpilot.software`. | Send test emails to each alias address; confirm which aliases receive mail, and remove any unmonitored aliases from the listed pages in a follow-up commit. |
| `TODO_OWNER-05` | DNS `www` Subdomain (**OPEN**) | `www.careerpilot.software` previously returned `NXDOMAIN`. | Configure DNS `CNAME` (`www` -> apex / `cname.vercel-dns.com`) + HTTPS redirect so `www` and apex behave consistently. |
| `TODO_OWNER-06` | Post-1-Dec Backend DB Audit (**OPEN**) | Render backend (`careerpilot-apii.onrender.com`) suspended until **2026-12-01**. | After `2026-12-01`, run a read-only production DB audit across Jobs, PG accommodation listings, Teacher/Counselor/Tutor profiles, `paper_request_boards`, `feedback`, and UGC review rows, then take a PostgreSQL backup before cleanup. |
| `TODO_OWNER-07` | Paper & Notes Licensing Clearance (**OPEN**) | 4 static paper detail routes (`/papers/jee-advanced-2024`, `/papers/gate-cs-2025`, `/papers/upsc-prelims-2025`, `/papers/neet-ug-2025`), `/paper-requests`, and `/feedback` remain `noindex, follow` and excluded from `sitemap.xml` (`docs/adsense/IP-REGISTER.md`). | Obtain documented permissions/uploader attestations before removing `noindex`, or keep them `noindex`. |
| `TODO_OWNER-08` | Legal Sign-Off (**OPEN**) | Privacy Policy, Terms, DMCA, Cookie Policy, and Consent Mode v2 updated technically in PR #15. | Review live legal/privacy pages on production before enabling `VITE_ADS_ENABLED=true`. |
| `TODO_OWNER-09` | AdSense Resubmission & `ADS_ENABLED` Gate (**OPEN**) | `ADS_ENABLED` stays `false` (no `<ins class="adsbygoogle">` slots on live traffic). **Do NOT resubmit** yet. | Resubmit for AdSense review **only after** post-1-Dec Render resumption, DB audit, and full `API-up` production audit PASS. Enable `VITE_ADS_ENABLED=true` only after approval. |
| `TODO_OWNER-11` | Post-1-Dec PostgreSQL Backup, PR #14 Merge & Migration `022` (**OPEN**) | Backend PR #14 (`adsense/backend-ugc-provenance-2026-11`) and `backend/database/migrations/022_ugc_provenance_and_reports.sql` remain **UNMERGED / UNAPPLIED** by instruction. | After `2026-12-01`: (1) verify Render DB health, (2) take full PostgreSQL backup (`pg_dump --format=custom --no-owner`), (3) review & merge PR #14 separately, (4) apply additive migration `022`, (5) deploy services & smoke-test `/report` + spam guards. |
| `TODO_OWNER-12` | AdSense Auto Ads Page Exclusions (**OPEN**) | Legal/utility/trust routes are excluded from `adsbygoogle.js` (`adAllowList.shared.mjs`); `/about` and `/colleges/predictor/methodology` are in the 37 allow-listed pages. | In Google AdSense (**Ads -> By site -> Edit -> Page exclusions**), exclude `/about`, `/colleges/predictor/methodology`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`, `/cookie-policy`, `/copyright`, `/editorial-policy`, `/methodology`, `/colleges/transparency`, `/corrections`, `/changelog`, and `/press` before enabling Auto ads. |
| `TODO_OWNER-13` | Google Search Console Sitemap Resubmit (**OPEN**) | Updated `sitemap.xml` contains `54` canonical indexable URLs (excluding the 7 `noindex` routes). | After PR #15 production deployment is verified live, resubmit `https://careerpilot.software/sitemap.xml` in Google Search Console and verify indexed coverage. |
