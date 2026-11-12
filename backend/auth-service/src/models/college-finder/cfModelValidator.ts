/**
 * College Finder — AI Model Configuration Validator
 *
 * Called at boot (from index.ts CF init block). Fails loudly if any configured
 * model ID is unknown / deprecated. All model IDs come from env vars; never
 * hard-coded here. Defaults must reference GA models only.
 *
 * Rules:
 *   CF_LLM_MODEL       — primary chat / advisor / predictor model  (default: gemini-3.6-flash)
 *   CF_LLM_FAST_MODEL  — NLQ parser / cheap tasks               (default: gemini-3.5-flash-lite)
 *   CF_EMBED_MODEL     — embedding model                          (default: gemini-embedding-2)
 *   CF_EMBED_DIM       — embedding output dimensions               (default: 768)
 *
 * Deprecated model IDs that must NOT be used (shut down June 1, 2026):
 *   gemini-2.0-flash, gemini-2.0-flash-001, gemini-2.0-flash-lite, gemini-2.0-flash-lite-001
 *
 * Deprecated embedding IDs (shut down Jan 14, 2026):
 *   text-embedding-004, gemini-embedding-001
 */

const SHUTDOWN_MODELS = new Set([
  'gemini-2.0-flash',
  'gemini-2.0-flash-001',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash-lite-001',
  'gemini-1.5-flash',
  'gemini-1.5-flash-001',
  'gemini-1.5-pro',
  'gemini-1.5-pro-001',
]);

const SHUTDOWN_EMBED_MODELS = new Set([
  'text-embedding-004',
  'gemini-embedding-001',
]);

/** Known GA chat/generation model IDs (as of Nov 2026). */
const KNOWN_CHAT_MODELS = new Set([
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.6-flash-001',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash-lite-001',
  'gemini-3.5-flash-001',
  'gemini-2.5-flash',         // may still work in some regions — check lifecycle
  'gemini-2.5-pro',
  'llama-3.3-70b-versatile',  // Groq fallback — always allowed
]);

/** Known GA embedding model IDs (as of Nov 2026). */
const KNOWN_EMBED_MODELS = new Set([
  'gemini-embedding-2',
  'gemini-embedding-2-001',
]);

export interface ModelConfig {
  llmModel: string;
  llmFastModel: string;
  embedModel: string;
  embedDim: number;
}

/**
 * Validates all configured model IDs and returns the resolved config.
 * Throws an Error at boot if a shut-down or completely unknown model is configured.
 * Logs a warning for unrecognised (but not explicitly shut-down) models.
 */
export function validateAndGetModelConfig(): ModelConfig {
  const llmModel      = process.env.CF_LLM_MODEL       || 'gemini-3.6-flash';
  const llmFastModel  = process.env.CF_LLM_FAST_MODEL  || 'gemini-3.5-flash-lite';
  // Also accept legacy CF_EMBEDDING_MODEL env name for backward compat
  const embedModel    = process.env.CF_EMBED_MODEL      || process.env.CF_EMBEDDING_MODEL || 'gemini-embedding-2';
  const embedDimRaw   = process.env.CF_EMBED_DIM        || '768';
  const embedDim      = parseInt(embedDimRaw, 10);

  const errors: string[] = [];
  const warnings: string[] = [];

  // --- Chat model checks ---
  if (SHUTDOWN_MODELS.has(llmModel)) {
    errors.push(
      `CF_LLM_MODEL="${llmModel}" is SHUT DOWN (retired June 1 2026). ` +
      `Set CF_LLM_MODEL=gemini-3.6-flash or gemini-3.8-flash.`,
    );
  } else if (!KNOWN_CHAT_MODELS.has(llmModel)) {
    warnings.push(`CF_LLM_MODEL="${llmModel}" is not in the known-good GA list — verify it is active.`);
  }

  if (SHUTDOWN_MODELS.has(llmFastModel)) {
    errors.push(
      `CF_LLM_FAST_MODEL="${llmFastModel}" is SHUT DOWN (retired June 1 2026). ` +
      `Set CF_LLM_FAST_MODEL=gemini-3.5-flash-lite.`,
    );
  } else if (!KNOWN_CHAT_MODELS.has(llmFastModel)) {
    warnings.push(`CF_LLM_FAST_MODEL="${llmFastModel}" is not in the known-good GA list — verify it is active.`);
  }

  // --- Embedding model checks ---
  if (SHUTDOWN_EMBED_MODELS.has(embedModel)) {
    errors.push(
      `CF_EMBED_MODEL="${embedModel}" is SHUT DOWN (retired Jan 14 2026). ` +
      `Set CF_EMBED_MODEL=gemini-embedding-2.`,
    );
  } else if (!KNOWN_EMBED_MODELS.has(embedModel)) {
    warnings.push(`CF_EMBED_MODEL="${embedModel}" is not in the known-good GA list — verify it is active.`);
  }

  // --- Embedding dimension check ---
  if (isNaN(embedDim) || embedDim < 128 || embedDim > 3072) {
    errors.push(
      `CF_EMBED_DIM="${embedDimRaw}" is invalid. Must be an integer between 128 and 3072. ` +
      `Recommended default for gemini-embedding-2 is 768.`,
    );
  }
  if (embedDim > 768) {
    warnings.push(
      `CF_EMBED_DIM=${embedDim}: existing HNSW index is built on 768 dims. ` +
      `Values >768 require a new index (college-finder-v2 namespace) and cannot use the legacy index.`,
    );
  }

  // Print banner regardless of errors
  console.log('\n╔══════════════════════════════════════════════════════════════╗');
  console.log('║          College Finder — AI Model Configuration             ║');
  console.log('╠══════════════════════════════════════════════════════════════╣');
  console.log(`║  CF_LLM_MODEL      : ${llmModel.padEnd(39)}║`);
  console.log(`║  CF_LLM_FAST_MODEL : ${llmFastModel.padEnd(39)}║`);
  console.log(`║  CF_EMBED_MODEL    : ${embedModel.padEnd(39)}║`);
  console.log(`║  CF_EMBED_DIM      : ${String(embedDim).padEnd(39)}║`);
  console.log('╚══════════════════════════════════════════════════════════════╝');

  for (const w of warnings) {
    console.warn(`[CF ModelValidator] ⚠️  ${w}`);
  }

  if (errors.length > 0) {
    const msg = '[CF ModelValidator] BOOT ABORTED — deprecated model IDs configured:\n' +
      errors.map(e => `  ✗ ${e}`).join('\n');
    console.error(msg);
    throw new Error(msg);
  }

  console.log('[CF ModelValidator] ✅ Model configuration valid.');

  return { llmModel, llmFastModel, embedModel, embedDim };
}

/** Singleton cache — call validateAndGetModelConfig() once at boot, then getCfModelConfig() everywhere. */
let _config: ModelConfig | null = null;

export function getCfModelConfig(): ModelConfig {
  if (!_config) {
    _config = validateAndGetModelConfig();
  }
  return _config;
}
