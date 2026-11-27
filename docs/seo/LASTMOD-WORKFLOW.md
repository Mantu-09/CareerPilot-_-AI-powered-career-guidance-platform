# Sitemap `<lastmod>` & Content Hash Workflow

This guide explains how CareerPilot keeps `frontend/public/sitemap.xml` deterministic across Windows and Linux builds so the `.github/workflows/seo.yml` (`Frontend SEO`) gate passes without false diffs.

---

## How `<lastmod>` Is Computed

During `npm --prefix frontend run build`, `frontend/postbuild.js` uses `frontend/scripts/content-hash.cjs`:

1. **Deterministic Content Hash (`extractRootHashSlice` / `computeRootHashFromHtml`):**
   - Extracts `<div id="root">...` up to `<script` or `<nav id="seo-internal-links"`.
   - Normalizes `\r\n` / `\r` to `\n`.
   - Strips HTML comments (`<!--...-->`, such as React hydration boundaries and GA4 comments).
   - Masks content-hashed asset filenames under `/assets/*` and `/static/*`.
   - Computes `sha256:...` over the normalized UTF-8 HTML slice.
2. **Date Resolution (`resolveSitemapLastmod`):**
   - **Never falls back to the build date (`new Date()`).**
   - In a normal build (`UPDATE_CONTENT_HASHES` unset), `<lastmod>` comes solely from existing recorded metadata in precedence order:
     1. `frontend/src/seo/content-dates.json` (`recordedDate`)
     2. `frontend/public/sitemap.xml` (`committedLastmod`)
     3. `route.lastModified` in `frontend/postbuild.js`
   - When `UPDATE_CONTENT_HASHES=1`:
     - Routes whose `sha256` hash matches `frontend/src/seo/content-hashes.json` keep their existing `<lastmod>` unchanged.
     - Routes whose `#root` HTML hash changed (or brand-new routes) receive `CONTENT_CHANGE_DATE` (`YYYY-MM-DD`) if provided (otherwise falling back to `route.lastModified` / existing recorded date).
3. **CI Gate (`.github/workflows/seo.yml`):**
   - Runs `npm --prefix frontend ci --include=dev`, `npm run build`, `node scripts/verify-routes.mjs`, and `diff -u public/sitemap.xml build/sitemap.xml`.
   - Any mismatch between `frontend/public/sitemap.xml` and `frontend/build/sitemap.xml` fails the PR / push check.

---

## Updating an Existing Indexable Page

When your change modifies the rendered `#root` content of one or more indexable routes and you want `<lastmod>` updated cleanly:

### 1. Run a Manifest Update Build

Use today's genuine content change date (`YYYY-MM-DD`):

**Bash / macOS / Linux:**
```bash
UPDATE_CONTENT_HASHES=1 CONTENT_CHANGE_DATE=YYYY-MM-DD npm --prefix frontend run build
```

**PowerShell (Windows):**
```powershell
$env:UPDATE_CONTENT_HASHES = '1'
$env:CONTENT_CHANGE_DATE = 'YYYY-MM-DD'
npm --prefix frontend run build
Remove-Item Env:UPDATE_CONTENT_HASHES, Env:CONTENT_CHANGE_DATE
```

Only routes whose `#root` content hash actually changed get `CONTENT_CHANGE_DATE` in `frontend/src/seo/content-dates.json` and `frontend/build/sitemap.xml`. Unchanged routes keep their existing dates.

### 2. Sync `frontend/public/sitemap.xml`

**Bash:**
```bash
cp frontend/build/sitemap.xml frontend/public/sitemap.xml
```

**PowerShell:**
```powershell
Copy-Item frontend/build/sitemap.xml frontend/public/sitemap.xml -Force
```

### 3. Verify Clean Normal Build (Zero Sitemap Diff)

Run a standard build **without** `UPDATE_CONTENT_HASHES` or `CONTENT_CHANGE_DATE` and confirm the diff matches what `.github/workflows/seo.yml` checks:

```bash
npm --prefix frontend run build
git diff --no-index -- frontend/public/sitemap.xml frontend/build/sitemap.xml
node frontend/scripts/verify-routes.mjs
node frontend/scripts/verify-seo-suite.cjs
```

All four commands must exit `0` (`git diff --no-index` must print nothing).

### 4. Files to Commit

Alongside your page/source edits, commit all three generated SEO manifest files:

- `frontend/src/seo/content-hashes.json`
- `frontend/src/seo/content-dates.json`
- `frontend/public/sitemap.xml`

*(Do not commit generated artifacts inside `frontend/build/` or `frontend/build-ssr/`.)*

---

## Adding a Brand-New Indexable Route

### What Happens If a New Route Has No Recorded Date

If you add a new indexable route (canonical `https://careerpilot.software<path>`, non-redirect, not `noindex`) without recording a date in `frontend/src/seo/content-dates.json`, `frontend/public/sitemap.xml`, `route.lastModified`, or `CONTENT_CHANGE_DATE`:

1. `resolveSitemapLastmod(...)` returns `null` instead of guessing today's build date.
2. `validateSitemapDates(entries)` in `frontend/scripts/content-hash.cjs` (called in `frontend/postbuild.js` **before** updating manifests or writing `build/sitemap.xml`) fails the build immediately with:
   ```text
   Error: Missing recorded lastmod date for indexable route(s): /your-new-route. Run with UPDATE_CONTENT_HASHES=1 CONTENT_CHANGE_DATE=YYYY-MM-DD (or add the route to src/seo/content-dates.json) and copy build/sitemap.xml to public/sitemap.xml.
   ```
3. `writeUrlset` in `frontend/scripts/sitemap-hygiene.cjs` additionally validates `/^\d{4}-\d{2}-\d{2}$/` for every sitemap `<url>` entry.

### Correct Workflow for a New Route

1. Add the route to `frontend/postbuild.js`, `frontend/scripts/verify-routes.mjs`, and `frontend/vercel.json`.
2. Run the manifest update build with `UPDATE_CONTENT_HASHES=1 CONTENT_CHANGE_DATE=YYYY-MM-DD`.
3. Copy `frontend/build/sitemap.xml` to `frontend/public/sitemap.xml`.
4. Re-run a clean `npm --prefix frontend run build`, check `git diff --no-index -- frontend/public/sitemap.xml frontend/build/sitemap.xml` is empty, and run `node frontend/scripts/verify-seo-suite.cjs`.
5. Commit the route code plus `frontend/src/seo/content-hashes.json`, `frontend/src/seo/content-dates.json`, and `frontend/public/sitemap.xml`.

---

## Purely Non-Content Changes

If you edit tests, docs, backend code, or non-rendered metadata such that no indexable route's `#root` HTML changes, you do **not** need `UPDATE_CONTENT_HASHES=1` — run `npm --prefix frontend run build` and verify `git diff --no-index -- frontend/public/sitemap.xml frontend/build/sitemap.xml` is empty.
