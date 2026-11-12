# Production Promotion Notes — College Finder Catalog & Schema

This document details the architectural requirements, safety constraints, and migration procedure for promoting the College Finder catalog, Schema v2 provenance layers, and ranking datasets from `carrierpilot_dev` to production.

---

## 1. Context: Production's Legacy Name Collapse

During Phase 0 and Phase 3 audits, a data discrepancy was identified between the raw AISHE source files and legacy production database counts:
- **Raw AISHE Source Records**: 71,024 distinct institutions (52,522 colleges, 1,438 universities, 17,064 standalone institutions).
- **Legacy Production Count**: ~70,578 institutions (~446 institutions missing).

### Root Cause
The legacy importer used a composite deduplication key of `(name_normalized, state)`. In Indian higher education, multiple legitimate, distinct institutions frequently share the exact same official name in the same state (e.g. Government Degree College, Government Polytechnic, Government Medical College, District Institute of Education and Training). 

By deduplicating on `(name_normalized, state)` rather than the official Ministry of Education primary key (`aishe_code`), the legacy importer collapsed 446 distinct institutions into single rows, losing their distinct district/city locations, pincodes, and academic affiliations.

### Dev Resolution
In `carrierpilot_dev`, the catalog was cleanly hydrated exclusively by `aishe_code`. Total catalog rows in dev:
- **Total `cf_colleges`**: 71,027 rows
  - **71,024** real AISHE institutions (52,522 colleges, 1,438 universities, 17,064 standalone)
  - **3** dev test fixtures (`is_fixture = true`)
  - **0** duplicate AISHE codes
  - **0** duplicate URL slugs

---

## 2. The ID Mapping Requirement (Preserving Foreign Keys)

Production contains live user data and relational dependencies that reference `cf_colleges(id)`:
1. `cf_user_shortlists.college_id`: User bookmarks and saved college portfolios.
2. `cf_rankings.college_id`: Historical ranking facts.
3. `cf_placements.college_id`: Salary and placement records.
4. `cf_cutoffs.college_id`: JoSAA / CSAB admission cutoffs.
5. `cf_college_embeddings.college_id`: Semantic search vector embeddings.

### Hard Rule: Zero Destructive Resets
- **NEVER** run `TRUNCATE cf_colleges CASCADE` on production.
- **NEVER** overwrite existing `id` (UUID) values for institutions already present in production.

### Mapping Strategy for Promotion
When syncing dev catalog updates to production:
1. **Existing Institutions (`aishe_code` match)**:
   - Retain the production `id` (`prod.id`).
   - Retain the existing production `slug` (to prevent broken external links and SEO regression).
   - Update metadata attributes (`streams`, `management`, `college_type`, `year_established`, `data_completeness_score`).
2. **Un-collapsed / Newly Added Institutions (New `aishe_code`)**:
   - Perform `INSERT` with a new `gen_random_uuid()`.
   - Ensure slug uniqueness by appending district suffix when slug collision occurs.

---

## 3. User Shortlist Preservation

User trust is paramount. Every user shortlist row in `cf_user_shortlists` references `cf_colleges.id`.
- Because the promotion strategy preserves production `id` values for all existing institutions, **100% of user shortlists remain intact**.
- A pre-promotion and post-promotion verification query MUST be executed:
  ```sql
  -- Must return 0 orphaned shortlists
  SELECT count(*) FROM cf_user_shortlists s
  LEFT JOIN cf_colleges c ON s.college_id = c.id
  WHERE c.id IS NULL;
  ```

---

## 4. Exclusion of Dev Fixtures

To ensure zero test or synthetic data enters production, dev fixtures are explicitly tracked in `cf_colleges`:
- Column: `is_fixture BOOLEAN NOT NULL DEFAULT FALSE`

### Marked Dev Fixtures (3 total):
1. `C-NURSE-01` — Government College of Nursing (Hyderabad) [Telangana]
2. `C-NURSE-02` — Government College of Nursing (Warangal) [Telangana]
3. `S-8001` — Indian Institute of Management Ahmedabad (Test fixture instance)

### Production Filter
All production export or replication scripts MUST filter out dev fixtures:
```sql
SELECT * FROM cf_colleges WHERE is_fixture = FALSE;
```
Under no circumstances should any institution with `is_fixture = true` or `aishe_code LIKE 'C-FAKE-%'` be promoted to production.

---

## 5. Promotion Checklist & Verification Steps

| Step | Action | Verification |
|:---|:---|:---|
| 1 | Run pre-flight safety check on environment variables (`CF_ALLOWED_DB_HOSTS`, `CF_ALLOWED_DB_USERS`) | Safety banner prints `ALLOWED` |
| 2 | Execute additive schema migrations (`009_phase1_provenance.sql`, `010_phase1_new_tables.sql`, `011_phase1_views.sql`, `013_sources_cleanup.sql`) | Schema matches dev |
| 3 | Seed canonical sources (`seedSources.ts`) | Exactly 25 canonical sources |
| 4 | Catalog upsert by `aishe_code` excluding `is_fixture = true` | Zero duplicate slugs, zero orphaned FKs |
| 5 | Run `verifyImport.ts` and API test suites | 100% pass |
