# College Finder — AI Model Registry

**Version:** 2.0  **Updated:** 2026-11-05  **Phase:** 0 Stabilise

> [!NOTE]
> **gemini-2.0-flash** reached its scheduled shutdown date on June 1, 2026.
> **text-embedding-004** (the previous embedding model referenced in early audit reports) and **gemini-embedding-001** (used in `college-finder-v1`) have reached deprecation/retirement in the 2026 lifecycle.
> While legacy models past their shutdown date may return HTTP 404/410 or degrade depending on API endpoint state, CareerPilot services employ multi-tier fallbacks (Groq `llama-3.3-70b-versatile` and deterministic rule engines). Fallback activation and error metrics should be monitored in logs (`logs/combined.log`).
> This document records the migration taken in Phase 0 to current GA models.

---

## Model IDs Found in the Repo (Pre-Phase-0)

| Location | Variable | Hard-coded ID | Shutdown date |
|----------|----------|---------------|---------------|
| `advisorLlm.service.ts:170` | fallback default | `gemini-2.0-flash` | 2026-06-01 |
| `cfChat.service.ts:461` | fallback default | `gemini-2.0-flash` | 2026-06-01 |
| `predictorLlm.service.ts:254` | fallback default | `gemini-2.0-flash` | 2026-06-01 |
| `parseCollegeQuery.ts:341` | fallback default | `gemini-2.0-flash` | 2026-06-01 |
| `vectorStore.service.ts:58` | fallback default | `gemini-embedding-001` | 2026-01-14 |
| `CfCollegeEmbedding.model.ts:75` | column default | `gemini-embedding-001` | 2026-01-14 |
| `ai-service/config/index.ts:25` | config default | `gemini-2.0-flash` | 2026-06-01 |
| `ai-service/config/index.ts:26` | config default | `gemini-embedding-001` | 2026-01-14 |
| `ai-service/controllers/ai.controller.ts:814,899,1381` | **hard-coded** | `gemini-2.0-flash` | 2026-06-01 |

> [!IMPORTANT]
> The `ai.controller.ts` occurrences were **fully hard-coded** (not behind an env var). These 3 instances have been replaced with `config.gemini.model` in Phase 0.

---

## Deprecation Timeline (Verified Nov 2026)

| Model ID | Category | Shutdown date | Source |
|----------|----------|---------------|--------|
| `gemini-2.0-flash` | Chat / generation | **2026-06-01** | Google AI deprecations page |
| `gemini-2.0-flash-001` | Chat / generation | **2026-06-01** | Google AI deprecations page |
| `gemini-2.0-flash-lite` | Chat (lite) | **2026-06-01** | Google AI deprecations page |
| `gemini-2.0-flash-lite-001` | Chat (lite) | **2026-06-01** | Google AI deprecations page |
| `gemini-1.5-flash` | Chat / generation | 2026 (earlier) | Google AI lifecycle |
| `gemini-1.5-pro` | Chat / generation | 2026 (earlier) | Google AI lifecycle |
| `text-embedding-004` | Embedding | **2026-01-14** | Google AI deprecations page |
| `gemini-embedding-001` | Embedding | 2026 (retired) | Google AI lifecycle |

---

## Current Model Choices (Phase 0)

### Chat / Advisor (CF_LLM_MODEL)

**Chosen: `gemini-3.6-flash`**

Rationale:
- GA stable Flash-class model as of Nov 2026
- Replaces the retired `gemini-2.0-flash` line
- Supports native function calling (required for chat tool loop)
- 1M token context window; 65k output limit
- Multimodal input support (future-proof for document uploads)
- `gemini-3.8-flash` is newer but may have higher latency/cost — stick with 3.6 until eval confirms benefit

### NLQ Parser / Fast Tasks (CF_LLM_FAST_MODEL) — NEW

**Chosen: `gemini-3.5-flash-lite`**

Rationale:
- Cheapest / fastest Flash-Lite class as of Nov 2026
- Used only for `parseCollegeQuery.ts` (NLQ → structured JSON) where cost and latency matter more than reasoning depth
- Falls back to `CF_LLM_MODEL` if unavailable
- Was previously sharing `CF_LLM_MODEL` default — now has its own env var `CF_LLM_FAST_MODEL`

### Embedding (CF_EMBED_MODEL)

**Chosen: `gemini-embedding-2`**

Rationale:
- Replaces retired `gemini-embedding-001` and `text-embedding-004`
- Natively multimodal (text + image + video + audio + PDF)
- Matryoshka Representation Learning: supports truncation from 128 to 3072 dims
- **768 dims retained** (same as existing HNSW index) — no index rebuild required
- 768 dims provides ~96% of full-3072-dim quality per Google benchmarks
- Same `outputDimensionality: 768` parameter works unchanged

### Groq Fallback (always Groq-side — no change)

**`llama-3.3-70b-versatile`** — unchanged, Groq-managed, not subject to Gemini deprecations.

---

## Fallback Order (All CF Services)

```
1. Gemini REST API (CF_LLM_MODEL = gemini-3.6-flash)
       ↓ on timeout / 4xx / 5xx
2. Groq REST API  (llama-3.3-70b-versatile, GROQ_API_KEY required)
       ↓ if GROQ_API_KEY not set or Groq also fails
3. Deterministic fallback (template-based, no LLM — always works)
```

For NLQ parsing specifically:
```
1. Gemini REST API (CF_LLM_FAST_MODEL = gemini-3.5-flash-lite)
       ↓
2. Keyword/regex rules (built-in, offline-safe)
```

---

## Embedding Vector Namespaces

| Namespace | Model | Status | Dims | HNSW Index |
|-----------|-------|--------|------|------------|
| `college-finder-v1` | `gemini-embedding-001` (legacy rows migrated from `text-embedding-004`) | **RETIRED** (kept, not deleted) | 768 | `idx_cf_college_embeddings_vector_hnsw` |
| `college-finder-v2` | `gemini-embedding-2` | **CURRENT** | 768 (Matryoshka) | same index (same dim) |

**Migration strategy:**
1. `syncEmbeddings.ts` now writes to `college-finder-v2` namespace by default
2. `queryVectorStore()` defaults to `college-finder-v2` for all new searches
3. `college-finder-v1` rows remain in the table until re-embed completes and eval passes
4. After eval confirms equivalence, `college-finder-v1` rows can be deleted (future phase)

**Why same HNSW index works:**  
Both namespaces use 768 dimensions. The existing HNSW index covers all rows in the table.  
Similarity queries filter `WHERE namespace = :namespace`, so v1 and v2 never mix in results.

**Tradeoff if dims are raised to >768 in future:**  
A second HNSW index on a new column would be required. Storage doubles, but quality approaches full 3072-dim. This is a future decision gated behind eval results.

---

## Environment Variables

| Variable | Purpose | Default (Phase 0) | Previously |
|----------|---------|-------------------|------------|
| `CF_LLM_MODEL` | Primary chat / advisor / predictor model | `gemini-3.6-flash` | `gemini-2.0-flash` (SHUT DOWN) |
| `CF_LLM_FAST_MODEL` | NLQ parser / cheap classification | `gemini-3.5-flash-lite` | *(new — shared CF_LLM_MODEL before)* |
| `CF_EMBED_MODEL` | Embedding model | `gemini-embedding-2` | `gemini-embedding-001` (RETIRED) |
| `CF_EMBED_DIM` | Embedding output dimensions | `768` | *(new — was hardcoded 768)* |
| `CF_EMBEDDING_MODEL` | Legacy alias for `CF_EMBED_MODEL` | — | Still accepted for backward compat |

> [!IMPORTANT]
> Set these in your `.env` file. The boot validator (`cfModelValidator.ts`) will **throw at startup** if a shut-down model ID is set.

---

## Boot Validation

[`cfModelValidator.ts`](../../backend/auth-service/src/models/college-finder/cfModelValidator.ts) is called inside `initCollegeFinderDb()` before any model sync.

- **Throws** if any `CF_LLM_MODEL`, `CF_LLM_FAST_MODEL`, or `CF_EMBED_MODEL` is in the shutdown list
- **Warns** if a model ID is unrecognised (not in known-good list) but not explicitly shut down
- **Throws** if `CF_EMBED_DIM` is outside 128–3072
- **Prints** a configuration banner on every boot

---

## AI Model Health Endpoint

```
GET /api/v1/cf/admin/health/ai
Auth: SUPER_ADMIN or PLATFORM_ADMIN JWT required
```

Makes one real tiny call to each configured model and returns:
```json
{
  "overall": "healthy",
  "fallback_order": ["gemini (chat_primary)", "gemini (chat_fast)", "groq (llama-3.3-70b-versatile)", "deterministic_fallback"],
  "models": {
    "chat_primary": { "model": "gemini-3.6-flash", "latency_ms": 312, "status": "pass" },
    "chat_fast":    { "model": "gemini-3.5-flash-lite", "latency_ms": 198, "status": "pass" },
    "embedding":    { "model": "gemini-embedding-2", "latency_ms": 240, "status": "pass", "returned_dim": 768, "configured_dim": 768 },
    "groq_fallback":{ "model": "llama-3.3-70b-versatile", "latency_ms": 450, "status": "pass" }
  }
}
```

Returns HTTP 206 if Gemini passes but Groq fails (degraded), or 503 if all fail.

---

## Offline Deterministic Guardrail Suite (Phase 0 Baseline)

> [!NOTE]
> `evals/runCollegeEval.ts` (`npm run eval:college`) is an **offline deterministic guardrail test (not model quality)** — it tests crisis regex interception, hallucination auditing, and prompt-injection rules against fixture responses without calling a live LLM.

No live-LLM eval diff was recorded in Phase 0 because:
1. `evals/runCollegeEval.ts` is an offline deterministic guardrail harness (no live Gemini API calls)
2. Model fallback defaults affect runtime generation only (see `evals/runLiveModelSmokeEval.ts` for real Gemini live evaluation)
3. Retrieval (pgvector similarity) uses 768-dim `gemini-embedding-2` across both namespaces
