# CareerPilot Intellectual Property & Content Rights Register (`IP-REGISTER.md`)

Date logged: 2026-11-27  
Scope: Third-party & user-generated material across `frontend/` and `backend/`

## 1. Previous Year Question Papers (`/papers/*`, `backend/auth-service/src/papers/*`)

- **Current State**:
  - Static curriculum hubs (`/papers`, `/papers/jee-main`, `/papers/neet`, `/papers/upsc`, `/papers/gate`, `/papers/cat`, `/papers/cuet`, `/papers/clat`, `/papers/ssc`, `/papers/school`, `/papers/college`, `/papers/competitive`) contain original CareerPilot syllabus/exam-pattern study summaries and remain `index, follow`.
  - Four static sample paper-detail routes (`/papers/jee-advanced-2024`, `/papers/gate-cs-2025`, `/papers/upsc-prelims-2025`, `/papers/neet-ug-2025`) present exam paper metadata/summaries without documented republication/license agreements on file.
  - Database-backed paper catalog (`backend/auth-service/src/papers/seed.ts`, `models.ts`): `seed.ts` references sample W3C sample PDF URL (`https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1.pdf`), while live DB PDFs/solutions have **no rights/provenance metadata fields on `Paper` yet**.
- **Risk Classification**: Medium–High if copyrighted examination booklets or third-party coaching solutions are indexed without provenance/fair-dealing basis.
- **Mitigation Applied**:
  - Set all 4 undocumented paper-detail routes to `noindex, follow` and excluded them from `sitemap.xml` (`Rule 1`: routes remain reachable and functional).
  - Removed `<ins class="adsbygoogle">` slots and `adsbygoogle.js` from `/papers/:slug` detail pages and API-backed paper request views.
  - Planned in **separate Backend PR (`Amendment G`)**: add nullable provenance fields (`source`, `sourceUrl`, `license`, `copyrightHolder`, `uploaderAttestation`) to `Paper` model without destructive DB changes.
  - See `docs/adsense/OWNER-ACTIONS.md` (`TODO_OWNER-07`) for licensing clearance vs keeping `noindex`.

## 2. Student Handwritten Notes (`/notes/*`, `backend/notes-service/*`)

- **Current State**:
  - Peer-contributed PDF notes served via signed proxy endpoints (`backend/notes-service/src/routes/notes.routes.ts`), currently unreachable while Render backend is suspended until 2026-12-01.
  - Existing `Note` schema (`backend/notes-service/src/models/Note.model.ts`) has no uploader copyright attestation, license, or original-source fields.
- **Risk Classification**: High if unverified textbook scans or copyrighted coaching notes are uploaded/indexed.
- **Mitigation Applied**:
  - `/notes/upload` converted from wildcard fallback into dedicated `noindex, follow` guidelines page explaining original-work expectations and DMCA rules.
  - Added visible `Report copyright / policy issue` links on `NoteViewerPage.tsx` and `NotesStreamPage.tsx` pointing to `/copyright` and `/corrections`.
  - Planned in **separate Backend PR (`Amendment G`)**: add nullable provenance fields (`source`, `sourceUrl`, `license`, `copyrightHolder`, `uploaderAttestation`) to `Note` model.
  - AdSense DMCA / Takedown policy (`DMCAPage.tsx`) & Editorial UGC Takedown section (`EditorialPolicyPage.tsx`) documented.

## 3. College Registry & Cutoff Data (`/colleges/*`, `frontend/src/data/indexable-colleges.json`, `college-finder`)

- **Source Basis**: Public statutory government datasets & conducting bodies documented on `/colleges/transparency` and `/colleges/predictor/methodology`:
  - AISHE institutional registry (Ministry of Education)
  - NIRF India Rankings (`nirfindia.org`)
  - JoSAA / CSAB (`josaa.nic.in`, `csab.nic.in`), MCC (`mcc.nic.in`), and state counselling bulletins
  - UGC Fake Universities advisory list & NAAC/NBA accreditation statuses
- **Risk Classification**: Low (factual/statistical government disclosures referenced with source attribution); high reputational risk ONLY if stale or synthetic claims remain.
- **Mitigation Applied**:
  - Corrected mismatched institutional name in `indexable-colleges.json` (`All India Institute of Medical Sciences, Delhi` verified via unit test `indexableColleges.test.ts`).
  - Added static statutory fallback + source-attribution honesty in `TransparencyPage.tsx` and `PredictorMethodologyPage.tsx`.
  - Kept live predictor (`/colleges/predictor`) and query-filtered URLs (`/colleges?...`) `noindex, follow`.

## 4. Logos, Institutional Marks & Brand Imagery (`frontend/public/`)

- **Inventory**:
  - Original CareerPilot brand marks: `cp-brand.png`, `cp-logo.png`, `logo192.png`, `logo512.png`, `og-image-default.png`, `favicon-*.png`, `icons/icon-*.png`, `images/founder.png`.
  - Third-party institutional logo asset on disk: `frontend/public/images/lpu-logo.png`.
  - Broken non-existent `og-image-*.png` references cleaned across `seoConfig.ts` and `postbuild.js` to point strictly to existing `og-image-default.png`.
- **Mitigation Applied**:
  - Replaced `lpu-logo.png` university badge usage in `HomePage.tsx` and `Footer.tsx` with plain-text `"Founded at LPU, Phagwara"` (`lpu-logo.png` file retained on disk for `Rule 1` non-destructiveness).
  - Updated `schemaGenerators.ts` to use existing `/logo512.png` instead of missing `/logo.png`.

## 5. Job Descriptions & External Opportunity Listings (`/jobs`, `backend/*`)

- **Risk Classification**: High AdSense policy risk if scraped third-party job descriptions, missing company attributions, or bare homepage links are indexed/monetized.
- **Current State**: Render backend suspended until 2026-12-01, so `/jobs` live records cannot be inspected via HTTP right now (`NOT VERIFIED` until 2026-12-01).
- **Mitigation Applied**:
  - Excluded `/jobs` from `ads.txt`/AdSense ad unit rendering and from `isAdAllowedPath` (`Amendment A` excludes API-dependent feeds).
  - Silenced API-down console noise on `JobsPage.tsx` and kept clear static fallback UX.
  - Added `TODO_OWNER-06` in `docs/adsense/OWNER-ACTIONS.md` requiring post-Dec-1 DB audit of job company names, apply links, and descriptions prior to indexing/monetizing `/jobs`.
