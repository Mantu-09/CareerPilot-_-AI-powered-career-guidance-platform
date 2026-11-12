# CareerPilot College Finder — State Counselling Adapter Framework (Phase 9)

This document specifies the architecture, standards, and step-by-step developer playbook for adding a new state engineering or medical (85% state quota) counselling system to the CareerPilot College Finder platform **in under a day**.

---

## 1. Architectural Philosophy

Indian higher education admissions are bifurcated between **national bodies** (JoSAA, CSAB, MCC AIQ) and **state authorities** (State CET Cell Maharashtra, KEA Karnataka, DoTE Tamil Nadu, WBJEEB West Bengal, AKTU Uttar Pradesh, TN DME, etc.).

Each state authority maintains idiosyncratic:
1. **Category & Sub-Category Reservation Schemes** (e.g., `GOPENH`, `GM_HK`, `OC_GOV`, `OBC_A_HS`).
2. **Quota Scopes** (Home University, Other than Home University, State Quota 85%, Hyderabad-Karnataka Article 371-J, 7.5% Govt School Horizontal Quota).
3. **Merit Metrics** (State Merit Rank, All India Rank, or aggregate Cutoff Marks out of 200).
4. **Data Formats** (JSON tables, CSV reports, scanned PDFs, HTML tables).

To eliminate repetitive boilerplate while guaranteeing strict data integrity and provenance, CareerPilot employs a **Reusable Adapter Pattern** (`IStateCounsellingAdapter`). Adding a state requires only configuration and a parser—not a redesign.

```mermaid
flowchart TD
    subgraph Staged Raw Ingestion
        A[Official Source / Portal] --> B["docs/college-finder/imports/&lt;state&gt;/raw/&lt;year&gt;/"]
        B --> C["Adapter.discover(year)"]
        C --> D["Adapter.fetchOrIngest()"]
    end

    subgraph Parsing and Validation
        D --> E["Adapter.parse(rawBuffer)"]
        E --> F{"Adapter.validate()"}
        F -- "Metric Invariant Failure" --> G["Reject & Abort Batch"]
        F -- "Valid Invariants" --> H["Adapter.resolveInstitute()"]
    end

    subgraph Multi-Tier Resolution
        H -- "Tier 1: cf_institute_codes" --> I[Exact Match: Confidence 1.0]
        H -- "Tier 2: cf_colleges Exact Name" --> I
        H -- "Tier 3: pg_trgm >= 0.88" --> J[Similarity Match: High Confidence]
        H -- "Tier 4: Unresolved" --> K["Queue to cf_match_candidates"]
    end

    subgraph Normalisation and Storage
        I & J --> L["Adapter.mapCategory() via cf_state_category_mappings"]
        L --> M["Upsert cf_cutoffs with Full Provenance"]
        M --> N["cf_import_runs & cf_import_raw_files Recorded"]
    end
```

---

## 2. Core Interfaces & Base Adapter

All state adapters extend `BaseStateAdapter` and implement `IStateCounsellingAdapter`:

```typescript
export interface IStateCounsellingAdapter {
  readonly state: string;
  readonly counsellingBody: string;
  readonly exam: string;
  readonly stream: 'Engineering' | 'Medical';
  readonly rankKind: 'rank' | 'score' | 'percentile';
  readonly scoreMax?: number;

  discover(year: number): Promise<StateCutoffFileDescriptor[]>;
  fetchOrIngest(descriptor: StateCutoffFileDescriptor): Promise<{ rawBuffer: Buffer; sha256: string; filePath: string }>;
  parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]>;
  resolveInstitute(rawCode: string, rawName: string): Promise<InstituteResolutionResult>;
  mapCategory(stateCategoryCode: string): CategoryMappingLookupResult;
  validate(rows: RawStateCutoffRow[]): StateValidationReport;
  load(rows: RawStateCutoffRow[], descriptor: StateCutoffFileDescriptor, options?: StateLoadOptions): Promise<StateLoadResult>;
}
```

### Invariant Rules Enforced by BaseStateAdapter

1. **Rank Systems (`rankKind: 'rank'`)**:
   - Lower rank represents superior merit.
   - Invariant: $1 \le \text{openingRank} \le \text{closingRank}$.
   - Ranks are stored in `opening_rank` and `closing_rank` (`INTEGER`).
   - Score columns (`opening_score`, `closing_score`) MUST remain `NULL`.

2. **Score Systems (`rankKind: 'score'`)** (e.g. Tamil Nadu TNEA):
   - Higher score represents superior merit.
   - Invariant: $\text{scoreMax} \ge \text{openingScore} \ge \text{closingScore} \ge 0$.
   - Scores are stored in `opening_score` and `closing_score` (`NUMERIC(7,3)`).
   - Rank columns (`opening_rank`, `closing_rank`) MUST remain `NULL`.
   - **CRITICAL**: The predictor engine evaluates scores as $\text{studentScore} \ge \text{closingScore}$. Rank queries NEVER match score rows, and score queries NEVER match rank rows.

3. **Provenance Tracking**:
   - Every load transaction is linked to an authority row in `cf_sources`.
   - Every import run records SHA-256 hashes and file byte counts in `cf_import_raw_files`.
   - Every cutoff row is upserted with its `exam_code`, `seat_type`, and `rank_kind`.

---

## 3. How to Add a State in Under a Day: Step-by-Step Playbook

Follow this 5-step checklist to onboard a new state:

### Step 1: Create Directory and Stage Official Raw Files
Create the raw directory structure under `docs/college-finder/imports/<state_slug>/raw/<year>/`:
```bash
docs/college-finder/imports/<state_slug>/raw/2025/
docs/college-finder/imports/<state_slug>/raw/2024/
```
Name the files descriptively (e.g., `<exam>_<year>_r1.json` or `<exam>_<year>_r1.csv`).

### Step 2: Define Category and Quota Rule Pack
Add definitions to `backend/auth-service/src/services/college-finder/adapters/stateCategoryRules.ts` citing the official primary legal order:

```typescript
{
  state: 'Odisha',
  counsellingBody: 'OJEE',
  stateCategoryCode: 'GEN_OR',
  canonicalCategory: 'OPEN',
  genderPool: 'Gender-Neutral',
  quotaScope: 'State Level',
  subReservation: null,
  description: 'General Unreserved Category — State Quota',
  citationRuleRef: 'OJEE Information Brochure Sec 3.2 (State Reservation Policy)',
}
```
Run `npx tsx backend/auth-service/scripts/college-finder/seedStateCategoryMappings.ts` to idempotently seed the database.

### Step 3: Implement the State Adapter Class
Create `backend/auth-service/src/services/college-finder/adapters/<StateName><Exam>Adapter.ts`:

```typescript
import { BaseStateAdapter } from './BaseStateAdapter';
import { StateCutoffFileDescriptor, RawStateCutoffRow } from './types';

export class OdishaOjeeAdapter extends BaseStateAdapter {
  readonly state = 'Odisha';
  readonly counsellingBody = 'OJEE';
  readonly exam = 'OJEE';
  readonly stream = 'Engineering' as const;
  readonly rankKind = 'rank' as const;

  async parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]> {
    const content = rawBuffer.toString('utf8');
    const parsed = JSON.parse(content);
    return parsed.map((item: any) => ({
      instituteCode: item.instituteCode || '',
      instituteNameRaw: item.instituteName || '',
      programCode: item.programCode || '',
      programNameRaw: item.programName || '',
      stateCategoryCode: item.categoryCode || 'GEN_OR',
      quotaRaw: item.quota || 'State Level',
      genderPoolRaw: 'Gender-Neutral',
      openingRank: parseInt(item.openingRank, 10),
      closingRank: parseInt(item.closingRank, 10),
      rankKind: 'rank',
      round: descriptor.round,
      year: descriptor.year,
    }));
  }
}
```

### Step 4: Register in the Adapter Registry
In `backend/auth-service/src/services/college-finder/adapters/stateAdapterRegistry.ts`:
```typescript
this.register(new OdishaOjeeAdapter());
```

### Step 5: Test and Ingest
1. Run a dry run to verify parsing and invariant validation:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/importStateCutoffs.ts --state=Odisha --dry-run
   ```
2. Run live ingestion into `carrierpilot_dev`:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/importStateCutoffs.ts --state=Odisha
   ```
3. Add unit tests in `backend/auth-service/src/__tests__/college-finder/phase9StateAdapters.test.ts`.

---

## 4. Multi-Tiered Institute Resolution Protocol

BaseStateAdapter resolves institute names using a 4-tier deterministic pipeline:
1. **Tier 1 (Approved Code Crosswalk)**: Checks `cf_institute_codes` for matching `(scheme, code)`. If found, links directly with confidence `1.0`.
2. **Tier 2 (Exact Case-Insensitive Name)**: Matches `cf_colleges.name` within the same state. If exact match found, links with confidence `1.0`.
3. **Tier 3 (Trigram Similarity)**: Uses PostgreSQL `similarity(name, :cleanName)` via `pg_trgm` restricted to the same state. Matches with score $\ge 0.88$ are auto-linked.
4. **Tier 4 (Human Review Queue)**: Any unresolved institute is automatically enqueued into `cf_match_candidates` with status `'pending'`. The cutoff record is safely quarantined until an administrator approves the link.

---

## 5. Wave 1 Coverage Status

| State | Authority / Counselling | Exam | Stream | Metric | Cutoff Scale | Status |
|---|---|---|---|---|---|---|
| **Maharashtra** | State CET Cell | MHT-CET | Engineering | Rank | State Merit Rank | **Active (Wave 1)** |
| **Karnataka** | KEA | KCET | Engineering | Rank | State Merit Rank | **Active (Wave 1)** |
| **Tamil Nadu** | DoTE / Anna Univ | TNEA | Engineering | Score | Aggregate / 200 | **Active (Wave 1)** |
| **West Bengal** | WBJEEB | WBJEE | Engineering | Rank | General Merit Rank | **Active (Wave 1)** |
| **Uttar Pradesh** | AKTU | UPTAC | Engineering | Rank | JEE-Main CRL | **Active (Wave 1)** |
| **Maharashtra** | State CET Cell (Medical) | NEET-UG | Medical (85% SQ) | Rank | NEET All India Rank | **Active (Wave 1)** |
| **Karnataka** | KEA (Medical) | NEET-UG | Medical (85% SQ) | Rank | NEET All India Rank | **Active (Wave 1)** |
| **Tamil Nadu** | TN DME Selection Comm. | NEET-UG | Medical (85% SQ) | Rank | NEET All India Rank | **Active (Wave 1)** |
