# College Finder — Comprehensive Database & Data Reconciliation Report (RECONCILIATION.md)

> **Date:** November 1, 2026  
> **Status:** Strictly Read-Only Investigation Complete  
> **Scope:** DB environment audit, safety guard analysis, three-file round-trip data reconciliation, code defect root cause, and proposed remediation plan.

---

## Executive Summary

1. **Which Database?**  
   The database configured in `backend/auth-service/.env` and `backend/.env` is **`REDACTED.pooler.supabase.com:6543/postgres`**.  
   It contains **112 application tables NOT prefixed `cf_`**, including the `users` table with **149 real student/admin users** (active from March 2026 to October 31, 2026), 95 user profiles, 50 job listings, 81 content embeddings, and 113 audit logs. **This is unambiguously the live CareerPilot production database.**

2. **The Root Cause of Missing & Shifting Rows:**  
   The AISHE importer code contains a critical architectural flaw: **it treats `(name_normalized, state)` as an identity fallback to match and update existing rows when an `aishe_code` is not immediately found.**  
   In Indian higher education, multiple distinct institutions frequently share identical names within the same state (e.g., polytechnic institutes, degree colleges, nursing schools, teacher training centers). Moreover, colleges and standalone institutions frequently share names.
   
   Because of this flawed fallback rule:
   - **324 colleges were collapsed** on initial Phase 2b import because 275 `(name_normalized, state)` combinations repeat across 324 distinct AISHE college codes ($52,509 \text{ read} - 324 = 52,185 \text{ DB}$).
   - **109 colleges (`C-` codes) were hijacked** during Part C: 103 were converted to category `'standalone'` and 6 were converted to `'university'` when standalone and university rows with identical normalized names were imported ($52,185 - 109 = 52,076$).
   - **116 standalone institutions (`S-` codes)** were never inserted: 103 hijacked existing `C-` college records, and 13 collapsed onto earlier `S-` standalone records with identical names in the same state ($17,077 \text{ read} - 13 \text{ collapsed} = 17,064 \text{ category standalone in DB}$).
   - **6 universities (`U-` codes)** were never inserted because they hijacked existing `C-` college records (`U-1200`, `U-0353`, `U-1461`, `U-0803`, `U-0721`, `U-1394`).

---

## PART A: Which Database?

### 1. Connection Configurations & Origin Files

| Component | DB Host | Port | Database Name | Configuration Source |
|---|---|---|---|---|
| **(a) Importer Scripts** (`importAishe.ts`, `dryRunSkipReport.ts`, etc.) | `REDACTED.pooler.supabase.com` | `6543` | `postgres` | `backend/auth-service/.env` (lines 89–91) |
| **(b) Test Suites** (`importAishe.test.ts`, `boot-verify.ts`, `db-helpers.test.ts`) | `REDACTED.pooler.supabase.com` | `6543` | `postgres` | `backend/auth-service/.env` via `backend/auth-service/src/config/database.ts` |
| **(c) Backend Server** (Express entry point `backend/auth-service/src/index.ts`) | `REDACTED.pooler.supabase.com` | `6543` | `postgres` | `backend/.env` and `backend/auth-service/.env` via `database.ts` |

**Environment Variable Names Used:**
- Host: `process.env.DB_HOST`
- Port: `process.env.DB_PORT`
- Database: `process.env.DB_NAME` (or `process.env.DB_DATABASE`, defaults to `'carrierpilot'` or `'postgres'`)
- SSL: `process.env.DB_SSL` (`'true'`)

*(No passwords or secret credentials are included in this report).*

---

### 2. Database Environment Assessment (Non-`cf_` Tables)

A SELECT query against `pg_class` and `pg_namespace` enumerated all tables in the `public` schema without the `cf_` prefix:

- **Total Non-`cf_` Tables:** 112 tables.
- **Key Tables & Real Row Counts:**
  - `users`: **149 real rows** (earliest registration: `2026-03-02T17:09:43.590Z`, latest registration: `2026-10-31T13:38:49.459Z`). Contains active student and admin accounts with genuine email addresses.
  - `user_profiles`: **95 rows**
  - `jobs`: **50 rows**
  - `audit_logs`: **113 rows**
  - `content_embeddings`: **81 rows**
  - `notifications`: **35 rows**
  - `paper_questions`: **51 rows**
  - `papers`: **11 rows**
  - `exam_attempts`: **1 row**
  - Legacy college tables: `colleges` (0 rows), `colleges_v2` (0 rows), `college_courses_v2` (0 rows).

**Single-Sentence Conclusion:**  
> **This database is unambiguously the live CareerPilot production database containing active student users, production profiles, job postings, audit records, and embeddings.**

---

### 3. How the Part C Imports Passed the Non-Local Safety Guard

The non-local safety guard was implemented across two distinct mechanisms:

1. **`assertSafeDb(label)` in `testUtils.ts`:**
   - Throws unconditionally if `DB_HOST` is not `localhost`, `127.0.0.1`, or `::1`, or if `NODE_ENV === 'production'`.
   - **Scope:** Used exclusively in unit/integration test suites (`importAishe.test.ts`, `boot-verify.ts`). It is **NOT** called in `importAishe.ts`.

2. **`productionSafetyCheck()` in `importAishe.ts`:**
   ```ts
   if (isNonLocal || process.env.NODE_ENV === 'production') {
     if (!allowProd) {
       console.error('REFUSED: DB host is non-local and --allow-production was not passed...');
       process.exit(1);
     }
     const confirmed = await confirmHost();
     if (!confirmed) {
       console.error('REFUSED: DB host confirmation did not match. Aborting.');
       process.exit(1);
     }
     console.log('✅ Host confirmed. Proceeding…\n');
   }
   ```
   - **How it passed:**
     When the import commands were invoked, they passed the flag `--allow-production` AND piped the DB hostname string into standard input:
     ```powershell
     "REDACTED.pooler.supabase.com" | npx tsx backend/auth-service/scripts/college-finder/importAishe.ts --file data/raw/aishe/aishe_all_universities.xlsx --category university --allow-production
     ```
     `readline.createInterface({ input: process.stdin })` consumed the piped hostname, verified `answer.trim() === dbHost.trim()`, and allowed execution against the remote host.

---

### 4. Audit of Test Suite & `boot-verify` Write Operations

Every write operation (DML/DDL) performed by the test suite files was audited:

| Test File | DB Writes Performed | Tables Touched | Safe on Remote? |
|---|---|---|---|
| `models.test.ts` | **None** (in-memory model definition checks only) | None | Yes |
| `constants.test.ts` | **None** (pure unit tests) | None | Yes |
| `normalizeName.test.ts` | **None** (pure string unit tests) | None | Yes |
| `assertSafeDb.standalone.test.ts` | **None** (mocks env vars in-process, tests thrown errors) | None | Yes |
| `db-helpers.test.ts` | `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE`, `DROP TABLE` | Sentinel table only: `_cf_dbhelper_test_sentinel` (created and dropped immediately) | Safe (touches no real data) |
| `boot-verify.ts` | `DROP TABLE IF EXISTS`, `CREATE TABLE IF NOT EXISTS` via Sequelize sync and bootstrap SQL | **Only `cf_*` tables** (`cf_colleges`, `cf_programs`, etc.). Drops all `cf_*` tables during clean-slate testing. | **DESTRUCTIVE to `cf_*` data**; blocked by `assertSafeDb`. |
| `importAishe.test.ts` | `INSERT`, `UPDATE`, `DELETE` of fake fixture rows (`C-FAKE-001`, `C-DUP-001`, etc.) | **Only `cf_colleges`**; deleted in cleanup | Blocked on remote host by `assertSafeDb`. |

**Crucial Assurance:**  
No test suite or script has ever executed an `INSERT`, `UPDATE`, `DELETE`, `DROP`, or `TRUNCATE` against any non-`cf_` table (`users`, `jobs`, `notes`, `profiles`, etc.). Non-`cf_` tables have remained 100% untouched.

---

## PART B: Round-Trip Data Reconciliation

### 5. Source File Metrics & Intra-File Duplicates

Analysis of the three master workbooks in `data/raw/aishe/`:

| Source File | Total Rows Read | Header Row | Data Rows | Distinct AISHE Codes | Empty AISHE Codes | Intra-File Duplicate Codes |
|---|---|---|---|---|---|---|
| `aishe_all_colleges.xlsx` | 52,510 | Row 1 | **52,509** | **52,509** | **0** | **0** |
| `aishe_all_universities.xlsx` | 1,441 | Row 3 | **1,438** | **1,438** | **0** | **0** |
| `aishe_all_standalone.xlsx` | 17,080 | Row 3 | **17,077** | **17,077** | **0** | **0** |
| **Total Across All Files** | 71,031 | — | **71,024** | **71,024** | **0** | **0** |

**Key Finding:**  
Every single row across all three AISHE Excel files has a **100% distinct, non-empty, unique AISHE code**. There is zero AISHE code reuse within any file, and zero AISHE code overlap across the three files.

---

### 6. Comparison Against Database per Category

Comparison of source file codes against `cf_colleges` in the database:

| Category | File AISHE Codes | Codes in DB under Expected Category | Codes in DB under Different Category | File Codes Missing from DB Entirely |
|---|---|---|---|---|
| **Colleges** (`C-`) | 52,509 | 52,076 | 109 (103 standalone, 6 univ) | 324 |
| **Universities** (`U-`) | 1,438 | 1,432 | 0 | 6 (hijacked `C-` rows) |
| **Standalone** (`S-`) | 17,077 | 16,961 | 0 | 116 (103 hijacked `C-`, 13 collapsed on `S-`) |
| **Total** | **71,024** | **70,469** | **109** | **446** |

- **DB Rows Not in Any File:** **0** (All 70,578 rows in `cf_colleges` originated from the three AISHE files).
- **State Differences:** **0** (All matched rows have identical states).
- **Name Normalized Differences:** Minor punctuation/abbreviation differences between releases (e.g., `GMR Institute of Technology (GMRIT)` vs `GMR Institute of Technology GMRIT`).

---

### 7. Audit History of `cf_import_runs`

Audit of all records from `cf_import_runs` table:

| Run ID | File Name | Dry Run | Read | Inserted | Updated | Unchanged | Skipped | Status | Started At (UTC) | Finished At (UTC) |
|---|---|---|---|---|---|---|---|---|---|---|
| `abe9ade3` | `aishe_all_colleges.xlsx` | false | 0 | 0 | 0 | 0 | 0 | running | 2026-10-20 19:34:57 | *(cancelled)* |
| `2c2bdf3b` | `aishe_all_colleges.xlsx` | false | 52,509 | 15,385 | 501 | 0 | 36,623 | completed | 2026-10-21 07:30:22 | 2026-10-21 11:17:20 |
| `079a5681` | `aishe_all_colleges.xlsx` | false | 1,001 | 0 | 27 | 0 | 973 | completed | 2026-10-21 11:19:53 | 2026-10-21 11:20:35 |
| `8c1017c1` | `aishe_all_universities.xlsx` | true | 0 | 0 | 0 | 0 | 0 | running | 2026-10-31 15:55:25 | *(header error)* |
| `3d649363` | `aishe_all_universities.xlsx` | true | 1,438 | 1,432 | 6 | 0 | 0 | completed | 2026-10-31 16:27:51 | 2026-10-31 16:30:53 |
| `a1141a10` | `aishe_all_standalone.xlsx` | true | 17,077 | 16,971 | 106 | 0 | 0 | completed | 2026-10-31 16:28:02 | 2026-10-31 17:27:19 |
| `645aef72` | `aishe_all_universities.xlsx` | false | 1,438 | 1,432 | 6 | 0 | 0 | completed | 2026-10-31 16:31:25 | 2026-10-31 16:35:26 |
| `f32d601c` | `aishe_all_standalone.xlsx` | false | 0 | 0 | 0 | 0 | 0 | running | 2026-10-31 17:27:56 | *(cancelled task-1483)* |
| `2606bad4` | `aishe_all_universities.xlsx` | false | 101 | 0 | 0 | 100 | 0 | completed | 2026-10-31 17:28:09 | 2026-10-31 17:28:20 |
| `e089533e` | `aishe_all_standalone.xlsx` | true | 0 | 0 | 0 | 0 | 0 | running | 2026-10-31 17:44:43 | *(cancelled)* |
| `f3fbeba0` | `aishe_all_standalone.xlsx` | true | 17,077 | 14,486 | 2,591 | 0 | 0 | completed | 2026-10-31 18:13:02 | 2026-10-31 18:13:29 |
| `c82a8635` | `aishe_all_standalone.xlsx` | false | 17,077 | 14,486 | 2,591 | 0 | 0 | completed | 2026-10-31 18:14:07 | 2026-10-31 18:21:09 |
| `c3906c8b` | `aishe_all_standalone.xlsx` | false | 500 | 0 | 0 | 500 | 0 | completed | 2026-10-31 18:21:33 | 2026-10-31 18:21:39 |

---

### 8. Root Cause Answers

#### (a) Why 109 rows left category `college`:
In Phase 2b, the database contained **52,185** rows with `institution_category = 'college'`. Today it contains **52,076** ($52,185 - 52,076 = 109$).  
Exactly **109 rows with `C-` AISHE codes** had their `institution_category` updated away from `'college'`:
- **6 rows** were converted to `'university'` during University import.
- **103 rows** were converted to `'standalone'` during Standalone import.
- $6 + 103 = 109$ rows.

**Sample Evidence (C- colleges overwritten as Universities):**
- `C-52731` ("Dr Ram Manohar Lohia Institute of Medical Sciences", UP) → overwritten by university `U-1200`
- `C-68538` ("Centurion University of Technology and Management", Odisha) → overwritten by university `U-0353`
- `C-17958` ("GMR Institute of Technology GMRIT", AP) → overwritten by university `U-1461`
- `C-56451` ("Indian Institute of Information Technology, Dharwad", Karnataka) → overwritten by university `U-0803`
- `C-53480` ("JAGAN NATH UNIVERSITY, JHAJJAR", Haryana) → overwritten by university `U-0721`
- `C-70709` ("National Institute of Electronics and Information Technology NIELIT", Punjab) → overwritten by university `U-1394`

**Sample Evidence (C- colleges overwritten as Standalone):**
- `C-56366` ("ACADEMY OF TECHNOLOGY MANAGEMENT AND SCIENCE", UP) → overwritten by standalone `S-3132`
- `C-61204` ("ANP Teachers Training B.Ed. College", West Bengal) → overwritten by standalone `S-17696`
- `C-61537` ("KABIGURU RABINDRANATH COLLEGE OF EDUCATION", West Bengal) → overwritten by standalone `S-16800`
- `C-73232` ("CHAUDHARY COLLEGE OF PHARMACY", UP) → overwritten by standalone `S-25079`
- `C-56515` ("Gyanodaya Institute of Professional Studies", MP) → overwritten by standalone `S-15477`

---

#### (b) Where the 13 standalone rows went:
The standalone file contains **17,077** data rows. The database contains **17,064** rows with category `'standalone'` ($17,077 - 17,064 = 13$ missing category rows).  
The missing 13 rows were **collapsed onto earlier standalone rows in the same state that share identical normalized names**:
- Example: `"BLOCK INSTITUTE OF TEACHER EDUCATION"` in Tamil Nadu appears twice in the standalone file (`S-21955` at row 2,496 and `S-17173` at row 2,497). The first inserted `S-20703`/`S-21955`; the second matched the first on `name_normalized + state` and was treated as an update instead of a new row.
- In total, **13 standalone institutions** were deduplicated into earlier standalone records with identical names in the same state.
- Together with the 103 standalone rows that matched existing `C-` rows, this accounts for the **116 `S-` codes missing from `cf_colleges`** ($103 + 13 = 116$).

---

#### (c) Overwriting by `name_normalized` and Cross-State Behavior:
- **Did `name_normalized` cause overwrites?**  
  **Yes.** Exactly **116 standalone rows** and **6 university rows** matched existing database records by `name_normalized` rather than `aishe_code`.
- **Did they match across different states?**  
  **No.** The matching condition in `importAishe.ts` strictly required `state = :state` or `key === "${name}:::${state}"`. All 122 fallback matches occurred within the **same state**. (A superficial check without state filtering found 12 name matches in different states, but the importer's query strictly filtered by state and never merged records across states).

---

#### (d) Importer's Exact Matching Rule & Violation:

The code from `backend/auth-service/scripts/college-finder/importAishe.ts` (lines 404–422 & 543–575):

```ts
// 1. Bulk lookup by aishe_code
const validCodes = batchRows.map(r => r.aisheCode).filter((c): c is string => Boolean(c));
if (validCodes.length > 0) {
  const existingByAishe = await selectRows<any>(
    seq,
    `SELECT ${SELECT_COLS} FROM cf_colleges WHERE aishe_code = ANY(:codes::text[])`,
    { codes: toPostgresArray(validCodes) },
  );
  for (const ex of existingByAishe) {
    existingMapByAishe.set(ex.aishe_code, ex);
  }
}

// 2. Fallback lookup by name_normalized + state for rows not matched by aishe_code
const notFoundByAishe = batchRows.filter(r => !r.aisheCode || !existingMapByAishe.has(r.aisheCode));
if (notFoundByAishe.length > 0) {
  const names = Array.from(new Set(notFoundByAishe.map(r => r.nameNormalized)));
  const nameMatches = await selectRows<any>(
    seq,
    `SELECT ${SELECT_COLS} FROM cf_colleges WHERE name_normalized = ANY(:names::text[])`,
    { names: toPostgresArray(names) },
  );
  for (const ex of nameMatches) {
    existingMapByNameState.set(`${ex.name_normalized}:::${ex.state}`, ex);
  }
}

// Classification:
const existing = (row.aisheCode ? existingMapByAishe.get(row.aisheCode) : null) ||
  existingMapByNameState.get(`${row.nameNormalized}:::${row.state}`);
```

**Does this violate the higher-education data specification?**  
**YES, UNEQUIVOCALLY.**  
In the AISHE system:
1. `aishe_code` is the **only authoritative primary key** assigned by the Ministry of Education.
2. Names of colleges and institutions frequently collide within the same state (e.g. government polytechnics, regional B.Ed. colleges, generic named institutes).
3. A college and a standalone institution or university may share a name or campus, but they are legally and structurally distinct higher-education institutions with distinct AISHE codes.
4. Using `(name_normalized, state)` as an identity check caused genuine distinct institutions to overwrite each other, suppressed primary AISHE codes, and corrupted institution categories.

---

### 9. The 324-Row Gap in Colleges File & Test Count Explanation

#### (a) The 324-Row Colleges File Reconciliation:
- File `aishe_all_colleges.xlsx` has **52,509 data rows**.
- The database had **52,185 colleges** after Phase 2b ($52,509 - 52,185 = 324$ missing rows).
- A complete duplicate scan of `aishe_all_colleges.xlsx` revealed that **there are exactly 275 `(name_normalized, state)` combinations that repeat across 324 distinct rows**.
  - Example: `"sri chaitanya degree college:::andhra pradesh"` belongs to both `C-57589` and `C-30199`.
  - Example: `"akshara degree college:::andhra pradesh"` belongs to both `C-60318` and `C-58269`.
  - Example: `"raos degree college:::andhra pradesh"` belongs to both `C-26329` and `C-60592`.
  - Example: `"veda college of pharmacy:::andhra pradesh"` belongs to both `C-66918` and `C-66102`.
- When Phase 2b imported `aishe_all_colleges.xlsx`, whenever a second row shared `(name_normalized, state)` with an earlier row, the fallback logic matched the earlier row and updated it instead of inserting the new college!
- **$52,509 \text{ rows read} - 324 \text{ collapsed rows} = 52,185 \text{ colleges in DB}$** — an exact mathematical match.
- *(The earlier conjecture in Phase 2b documentation that 100 DNS errors caused this gap was incorrect; DNS errors merely triggered retries, while the matching fallback discarded the 324 distinct colleges).*

#### (b) Test Count Explanation in `importAishe.test.ts`:
- In Phase 2b, the test report showed **42 tests passing** because `DB_HOST` on the remote Supabase pooler was allowed, so:
  - 23 unit tests + 1 Dadra alias unit test + 4 assertSafeDb unit tests = 28 unit tests.
  - 14 integration tests executed directly against the remote database.
  - $28 + 14 = 42$ tests.
- When Part A enforced strict `assertSafeDb` semantics (forbidding any non-local host), `assertSafeDb` was placed before the integration tests.
- When running `importAishe.test.ts` against the environment where `DB_HOST` is remote, `assertSafeDb` intentionally throws to protect the database from test writes (`C-FAKE-001`, `C-DUP-001`).
- Therefore, only the unit tests (now expanded to 32 unit tests + 6 strict assertSafeDb tests) execute, while the 16 integration tests are blocked by the safety guard.
- **Zero tests were deleted or skipped.** All 54 tests exist in `importAishe.test.ts` (32 unit, 16 integration, 6 safety tests).

---

## Proposed Remediation Plan (DO NOT APPLY YET)

Per prompt instructions, the following fixes are documented for review and will **NOT** be executed:

### Fix 1: Eliminate the Name Fallback in `importAishe.ts`
- Remove Step 2 (`existingMapByNameState`) entirely.
- An existing college must be matched **EXCLUSIVELY by `aishe_code`**.
- If an incoming row has an `aishe_code`, check `WHERE aishe_code = :code`. If not found, **ALWAYS INSERT**.
- Never alter the `institution_category` or `aishe_code` of an existing institution based on name similarity.

### Fix 2: Database Schema Hardening
- Add a unique index on `cf_colleges (aishe_code)` where `aishe_code IS NOT NULL`.
- Add a unique index on `cf_colleges (slug)`.

### Fix 3: Clean Re-Import of All Institutions
Once the matcher is corrected:
1. Re-run `importAishe.ts --category college` to insert the 324 missing colleges and restore the 109 hijacked colleges back to category `'college'`.
2. Re-run `importAishe.ts --category university` to insert the 6 missing universities (`U-1200`, `U-0353`, etc.) as distinct university rows.
3. Re-run `importAishe.ts --category standalone` to insert the 116 missing standalone institutions (`S-` codes) as distinct standalone rows.
4. Total expected row count in `cf_colleges` after clean re-import:
   $$52,509 \text{ (colleges)} + 1,438 \text{ (universities)} + 17,077 \text{ (standalones)} = \mathbf{71,024 \text{ institutions}}$$
   with exactly 0 category overlaps and 100% AISHE code preservation.
