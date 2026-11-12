# College Finder — Production Runbook (RUNBOOK.md)

> **Version:** 1.0.0  
> **Target Environment:** Render + Supabase / PostgreSQL (pgvector enabled)  
> **Audience:** DevOps, Site Reliability Engineers (SRE), Platform Engineers, On-Call Admins  
> **Last Updated:** 2026-11-02  

---

## 1. System Overview & Architecture

College Finder is an additive subsystem within CarrierPilot providing college discovery, cutoff prediction, side-by-side comparison, and AI-guided advisory for students aged 14–22.

### Component Map
- **Frontend:** React 18 + Vite + TypeScript (SPA with SSR prerendered landing pages).
- **Backend:** Node.js + Express + Sequelize (`backend/auth-service`).
- **Database:** PostgreSQL with `pg_trgm`, `unaccent`, and `vector` (pgvector 768-dim) extensions. All tables are strictly prefixed with `cf_`.
- **AI Infrastructure:** Google Gemini 2.0 Flash (`CF_LLM_MODEL`) with native function calling + Groq fallback (`llama-3.3-70b-versatile`). Embeddings generated via `gemini-embedding-001` (`CF_EMBEDDING_MODEL`).

### Core Environment Variables

| Variable | Default Value | Description | Criticality |
|---|---|---|---|
| `CF_DB_BOOTSTRAP` | `true` | Permanent production flag allowing `cf_*` models and SQL bootstrap to load. | **Mandatory** |
| `CF_AI_ENABLED` | `true` | Master kill switch for LLM operations. When `false`, degrades to deterministic templates and regex parsing. | **Operational Control** |
| `CF_SEMANTIC_ENABLED` | `true` | Kill switch for vector similarity search. When `false`, executes SQL full-text and trigram queries only. | **Operational Control** |
| `CF_LLM_MODEL` | `gemini-2.0-flash` | Gemini model name for natural-language extraction and advisor chat. | Config |
| `CF_EMBEDDING_MODEL` | `gemini-embedding-001` | Embedding model identifier stored on all vector rows. | Config |
| `CF_INDEX_COMPLETENESS_THRESHOLD` | `40` | Minimum `data_completeness_score` required for search engine indexing. | SEO / Quality |

---

## 2. Staged Rollout Plan

To ensure zero downtime, verified AI safety, and system stability under traffic, deployment is staged across three sequential phases.

```
+-----------------------------------------------------------------+
| Stage 1: Admins Only                                            |
| - Gated by JWT role ('admin') and canary header / cookie        |
| - Verify db health, run eval harness, audit telemetry           |
+-------------------------------+---------------------------------+
                                | Passed (0 blockers)
                                v
+-----------------------------------------------------------------+
| Stage 2: 10% Canary                                             |
| - Gated by userId hash % 100 < 10                               |
| - 48h soak period, track p95 latency, errors, LLM token budget   |
+-------------------------------+---------------------------------+
                                | Passed (0 P0/P1 incidents)
                                v
+-----------------------------------------------------------------+
| Stage 3: General Availability (100% Public)                     |
| - Expose full navbar links, sitemap indexing, public traffic    |
+-----------------------------------------------------------------+
```

### Stage 1: Admins Only (Internal Validation)
1. **Activation:**
   - In production backend environment, set:
     ```bash
     CF_STAGE_GATE=admin
     ```
   - Only authenticated users with `role: "admin"` in their JWT or requests with `X-CF-Canary-Access: <ADMIN_SECRET>` can access `/api/v1/colleges/*` mutation and AI endpoints. All unauthenticated requests receive public catalog read-only access.
2. **Verification Checklist:**
   - [ ] Run health check: `GET https://carrierpilot.software/api/v1/colleges/health` $\rightarrow$ Expect `status: "healthy"`.
   - [ ] Check telemetry: `GET https://carrierpilot.software/api/v1/colleges/admin/observability` $\rightarrow$ Confirm zero errors.
   - [ ] Run test search, suggest, detail, predictor, and 3-turn advisor chat.
   - [ ] Confirm no regressions on legacy core routes (`/dashboard`, `/profile`, `/assessment`).

### Stage 2: 10% Canary (Targeted Student Beta)
1. **Activation:**
   - Update environment:
     ```bash
     CF_STAGE_GATE=canary_10
     ```
   - Hashing logic:
     $$\text{hash}(\text{userId}) \pmod{100} < 10$$
     Users matching the hash bucket receive AI Search and Chat features; all other users see standard deterministic catalog search.
2. **Monitoring Period (48 Hours):**
   - Monitor SRE dashboard `/api/v1/colleges/admin/observability`.
   - Thresholds for automatic canary rollback:
     - Server error rate ($5xx$) $> 0.5\%$.
     - p95 latency $> 500\text{ ms}$ on listing / suggest.
     - Fallback rate $> 5.0\%$.
     - Any hallucination rejection triggering safety alerts.

### Stage 3: General Availability (100% Public Traffic)
1. **Activation:**
   - Update environment:
     ```bash
     CF_STAGE_GATE=public
     ```
2. Enable direct top navigation entries on frontend if not already public.
3. Verify search engine crawlers can fetch `https://carrierpilot.software/sitemap-colleges.xml`.

---

## 3. Production Import Sequence with Backups

All data imports and heavy sync scripts **MUST** be run sequentially as standalone processes outside the live web service process (Override O-5).

> [!CAUTION]
> Never execute raw bulk imports during peak student hours (10:00 – 20:00 IST). Schedule runs during maintenance windows (02:00 – 06:00 IST).

### Step-by-Step Execution Sequence

#### Step 0: Pre-Deployment Full Database Backup
Before applying any migration or starting deployment, capture a standalone PostgreSQL binary dump:
```bash
pg_dump -Fc -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
  -f "carrierpilot_backup_pre_cf_$(date +%Y%m%d_%H%M%S).dump"
```
*Verify backup integrity:*
```bash
pg_restore --list carrierpilot_backup_pre_cf_*.dump | head -n 20
```

#### Step 1: Deploy Backend Code with Rollout Gate
1. Deploy git tag or release commit to Render auth-service.
2. In Render Dashboard $\rightarrow$ auth-service $\rightarrow$ Environment:
   ```bash
   CF_DB_BOOTSTRAP=true
   ```
3. Restart auth-service.
4. Verify bootstrap log:
   ```
   ✅ [College Finder] Bootstrap completed: 33 indexes and constraints active.
   ✅ [College Finder] Database initialized successfully.
   ```

#### Step 2: Import AISHE Base Institutions (Part C Colleges, Universities, Standalone)
1. Run pre-import dry-run check:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/importAishe.ts --file=data/aishe_2022_part_c.xlsx --dry-run
   ```
2. Execute live import:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/importAishe.ts --file=data/aishe_2022_part_c.xlsx
   ```
3. Verify row counts and audit trail:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/showImportRuns.ts
   npx tsx backend/auth-service/scripts/college-finder/verifyPartC.ts
   ```

#### Step 3: Checkpoint Backup 1
```bash
pg_dump -Fc -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
  -t "cf_*" -f "cf_tables_after_aishe_$(date +%Y%m%d_%H%M%S).dump"
```

#### Step 4: Import NIRF 2025 Rankings & Placements
1. Ingest all 8 NIRF 2025 categories:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/runAllNirfImports.ts
   ```
2. Verify rank bindings and audit trail in `cf_rankings` and `cf_placements`.

#### Step 5: Import AICTE Approvals
1. Ingest AICTE approved institutions dataset:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/importAicte.ts --file=data/aicte_approved_institutions.xlsx
   ```
2. Verify AICTE approval flags and AISHE resolution rates.

#### Step 6: Recompute Completeness Scores
1. Calculate composite data completeness (0–100) across all active colleges:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/recompute.ts
   ```
2. Verify distributions (at least 100+ colleges should meet $\ge 40$ indexability bar).

#### Step 7: Checkpoint Backup 2
```bash
pg_dump -Fc -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
  -t "cf_*" -f "cf_tables_after_enrichment_$(date +%Y%m%d_%H%M%S).dump"
```

#### Step 8: Vector Embeddings Sync (Semantic Search)
1. Incrementally generate and sync embeddings to `cf_college_embeddings` with pgvector:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/syncEmbeddings.ts --batch-size=50
   ```
2. Verify that `data_hash` tracks row updates and orphan embeddings are pruned.

#### Step 9: Generate Static Sitemaps
1. Run chunked XML sitemap generator:
   ```bash
   npx tsx backend/auth-service/scripts/college-finder/generateSitemaps.ts
   ```
2. Verify generated output files:
   - `frontend/public/sitemap-colleges.xml`
   - `frontend/public/sitemaps/colleges-*.xml` (each $\le 5,000$ URLs).

---

## 4. Rollback Procedures per Phase (Data and Code)

In case of critical failures, use the following procedures to safely revert changes.

### Fast Code Rollback (Zero Downtime)
If a critical application bug occurs in production:
1. In Render Dashboard $\rightarrow$ Select `auth-service` / `frontend`.
2. Navigate to **Deploys** $\rightarrow$ Click **Rollback** on the previous stable commit.
3. Deploy completes in under 2 minutes.

### Database Migration Rollbacks (Targeted Reversion)
All College Finder migrations have strictly isolated, reversible rollback scripts that **NEVER** affect non-`cf_` tables:

| Target Subsystem | Rollback SQL Script | Impact |
|---|---|---|
| Phase 13 / 6 (Optimized Indexes) | `docs/college-finder/sql/006_cf_indexes_rollback.sql` | Drops pattern ops and composite indexes. Tables remain intact. |
| Phase 9 / 11 (Chat History) | `docs/college-finder/sql/005_cf_chat_rollback.sql` | Drops `cf_advisor_messages` and `cf_advisor_conversations`. |
| Phase 7 / 8 (Vector Embeddings) | `docs/college-finder/sql/004_cf_embeddings_rollback.sql` | Drops `cf_college_embeddings` and vector distance indexes. |
| Phase 6 (Preferences & Tokens) | `docs/college-finder/sql/003_cf_advisor_rollback.sql` | Drops `cf_student_preferences` and `cf_ai_usage`. |
| Phase 5 (Verified Flags) | `docs/college-finder/sql/002_cf_verified_status_rollback.sql` | Reverts verification enum alterations. |
| **Nuclear Reversion** (Full Subsystem Purge) | `docs/college-finder/sql/001_cf_schema_rollback.sql` | **Drops all 11 `cf_*` tables in reverse dependency order.** Does not touch users, auth, assessments, or legacy tables! |

#### How to Execute Rollback SQL:
```bash
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
  -f docs/college-finder/sql/006_cf_indexes_rollback.sql
```

### Full Database Restore from Dump
If severe data corruption occurs:
```bash
# 1. Terminate existing backend connections
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "
  SELECT pg_terminate_backend(pid) 
  FROM pg_stat_activity 
  WHERE datname = '$DB_NAME' AND pid <> pg_backend_pid();"

# 2. Restore cf_* tables from the latest verified checkpoint dump
pg_restore -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
  --clean --if-exists --verbose cf_tables_after_enrichment_*.dump
```

---

## 5. Kill Switch Operational Runbook

When an AI provider outage, unexpected cost spike, or abnormal model response occurs, trigger the kill switches immediately without redeploying code.

```
                     +---------------------------------------+
                     |         Anomaly Detected              |
                     +-------------------+-------------------+
                                         |
               +-------------------------+-------------------------+
               |                                                   |
               v                                                   v
     [LLM Provider Outage /                              [Vector DB Outage /
      Hallucination Spikes]                               Embedding Latency]
               |                                                   |
               v                                                   v
   Set CF_AI_ENABLED=false                             Set CF_SEMANTIC_ENABLED=false
               |                                                   |
               v                                                   v
   Graceful Degradation:                               Graceful Degradation:
   - Regex/Deterministic parser                        - PostgreSQL Trigram/Fulltext
   - Hardened factual templates                        - Faceted SQL filtering
   - Clear UI banner notice                            - Uninterrupted discovery
```

### Kill Switch 1: `CF_AI_ENABLED=false` (Instant LLM Shutdown)
- **When to use:**
  - Gemini API returns widespread 5xx errors or rate-limit saturation.
  - Unexpected token cost spike exceeding budget.
  - Any detected prompt injection or hallucination risk.
- **How to execute:**
  1. Open Render Dashboard $\rightarrow$ `auth-service` $\rightarrow$ **Environment**.
  2. Set:
     ```bash
     CF_AI_ENABLED=false
     ```
  3. Click **Save Changes**. Render performs zero-downtime hot reload.
- **Immediate System Behavior:**
  - `parseCollegeQuery()` bypasses Gemini and runs deterministic keyword/regex extraction.
  - `/smart-search` runs in `"basic_sql"` mode with a visible banner: `"AI search is currently operating in standard mode."`
  - `/colleges/advisor` chat returns verified factual summaries directly from SQL without LLM synthesis.
  - Predictor and Profile Wizard run 100% deterministically.

### Kill Switch 2: `CF_SEMANTIC_ENABLED=false` (Vector Search Bypass)
- **When to use:**
  - High pgvector query latency ($> 300\text{ ms}$).
  - Vector index corruption or embedding service unavailability.
- **How to execute:**
  1. Set environment variable:
     ```bash
     CF_SEMANTIC_ENABLED=false
     ```
  2. Click **Save Changes**.
- **Immediate System Behavior:**
  - `hybridSearchColleges()` bypasses vector distance calculation entirely.
  - Full-text search and PostgreSQL Trigram matching (`similarity()`) handle all queries with zero disruption.

---

## 6. Incident Escalation & Response Playbooks

### Severity Levels & Response Targets

| Severity | Definition | Response SLA | Target Resolution | Escalation Path |
|---|---|---|---|---|
| **P0 (Critical)** | Service down, database outage, or crisis detection failure on self-harm inputs. | **15 minutes** | $< 1\text{ hour}$ | On-Call SRE $\rightarrow$ Lead Platform Eng $\rightarrow$ CTO |
| **P1 (High)** | LLM hallucinating unverified fees/cutoffs, IDOR vulnerability, or 5xx $> 2\%$. | **30 minutes** | $< 4\text{ hours}$ | SRE $\rightarrow$ AI Safety Lead $\rightarrow$ Backend Lead |
| **P2 (Medium)** | Search latency p95 $> 500\text{ ms}$, weekly freshness job failure, or vector drift. | **2 hours** | $< 24\text{ hours}$ | Backend Engineer |
| **P3 (Low)** | Minor UI styling bug, non-critical typo, or missing analytics counter. | **24 hours** | Next sprint | Frontend Engineer |

### Contact Directory

| Role | Contact Channel | Primary Escalation |
|---|---|---|
| **Primary On-Call SRE** | PagerDuty / Slack `#alerts-production` | `sre-oncall@carrierpilot.internal` |
| **Platform & DB Lead** | Slack `#engineering-platform` | `db-admin@carrierpilot.internal` |
| **AI Safety Officer** | Slack `#ai-safety-ops` | `safety-officer@carrierpilot.internal` |
| **National Student Tele-MANAS** | Direct Helpline Number | **`14416`** or **`1800-891-4416`** |
| **Vandrevala Foundation** | Direct Helpline Number | **`9999 666 555`** |
| **AASRA Helpline** | Direct Helpline Number | **`91-9820466726`** |

### Incident Playbook: Crisis / Distressed Student Detection
1. **Behavior:** If a student enters messages expressing suicidal ideation or acute distress in advisor chat, the system triggers the crisis detection layer.
2. **Mandatory Output:** The system **MUST** immediately respond with supportive, non-judgmental guidance providing emergency helplines (`14416`, `9152987821`, `9999 666 555`) and refrain from academic recommendations.
3. **Audit:** Confirm event is recorded in internal observability logs without logging the student's message content (DPDP compliance).

---

## 7. Scheduled Freshness & Maintenance Operations

The weekly freshness job runs automatically via `node-cron` scheduled in `backend/auth-service/src/index.ts`:

- **Schedule:** Every Sunday at `03:00 IST` (`0 3 * * 0`).
- **Tasks Performed:**
  1. Recomputes data completeness scores (0–100) across all 71,000+ colleges.
  2. Flags facts (cutoffs, fees, placements, rankings) older than 12 months with `is_stale = true`.
  3. Detects and deletes orphaned vector embeddings whose college records were hidden or deleted.
  4. Records run summary and error count into `cf_change_log`.

### Manual Trigger:
To trigger the freshness job manually on demand via CLI:
```bash
# Dry run (audits without writing changes)
npx tsx backend/auth-service/scripts/college-finder/runFreshnessJob.ts --dry-run

# Live run
npx tsx backend/auth-service/scripts/college-finder/runFreshnessJob.ts
```

---

## 8. Verification & Pre-Flight Checklist

Before declaring any release ready for production traffic, execute the full test verification battery:

```bash
# 1. Run Offline Deterministic Guardrail Harness (not model quality; fixture safety/audit checks)
npm run eval:college

# 2. Run Backend Unit & Integration Tests (183 tests)
npx tsx --test backend/auth-service/src/__tests__/college-finder/*.unit.test.ts

# 3. Run Frontend Unit Tests (23 tests)
npm --prefix frontend test -- --run

# 4. Run Frontend Production Typecheck & Build
npm --prefix frontend run build
```

*All four checks must exit with code `0` before proceeding with traffic expansion.*
