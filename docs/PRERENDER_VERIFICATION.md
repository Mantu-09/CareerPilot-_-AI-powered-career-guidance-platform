# Prerender Sync Guard Verification

## Overview
CareerPilot employs static HTML prerendering via `frontend/postbuild.js` to ensure search engine crawlers (such as Googlebot) and users without JavaScript receive full, semantic HTML representations of all public pages, including:
- **Trust & Legal Pages**: `/about`, `/contact`, `/privacy`, `/privacy-policy`, `/terms`, `/disclaimer`, `/cookie-policy`, `/copyright`
- **Career Guides Hub & Articles**: `/guides`, `/guides/*` (all 10 published guide articles)
- **Academic Archives**: `/papers`, `/notes`
- **Homepage**: `/`

To avoid cloaking or discrepancies between server-delivered static HTML and client-hydrated DOM, the Prerender Sync Guard ensures high textual parity, accurate metadata, and consistent branding.

---

## Tooling & Architecture
The verification script is located at:
```
scripts/verify-prerender.mjs
```

### Key Characteristics:
1. **Zero Contamination of `package.json`**:
   The script dynamically loads `playwright` from `d:/audit-tools/node_modules/playwright` (or local fallback), ensuring no testing dependencies are added to the production `frontend/package.json` or `package-lock.json`.
2. **Dual-Mode Execution**:
   - **Local Mode (Default)**: Spawns a lightweight static HTTP server serving `frontend/build/` to verify local production build output.
   - **Remote Mode**: Accepts a live Preview or Production URL as an argument (`node scripts/verify-prerender.mjs https://<preview-domain>`).
3. **Parity Metrics**:
   - Strips markup, scripts, and stylesheets to compare raw visible words vs. Playwright's evaluated `document.body.innerText`.
   - Computes similarity percentage: `(minWords / maxWords) * 100`.
   - Detects console warnings, hydration mismatches, and layout flashes.

---

## Verified Routes & Parity Targets

| Route Category | Routes Tested | Minimum Word Target | Parity Target |
| :--- | :--- | :--- | :--- |
| **Trust & Legal** | `/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`, `/cookie-policy`, `/copyright` | 400+ words | MATCH (>= 70%) |
| **Guides Hub** | `/guides` | 500+ words | MATCH (>= 75%) |
| **Guide Articles** | 10 published guides in `/guides/*` | 900+ words | MATCH (>= 80%) |
| **Resources** | `/papers`, `/notes` | 400+ words | MATCH (>= 70%) |
| **Homepage** | `/` | 500+ words | MATCH (>= 60%) |

---

## How to Run

### 1. Build Frontend
```bash
cd frontend
npm run build:nocheck
```

### 2. Run Verification
```bash
# Against local build
node scripts/verify-prerender.mjs

# Against Vercel Preview
node scripts/verify-prerender.mjs https://carrierpilot-<preview-id>.vercel.app
```
