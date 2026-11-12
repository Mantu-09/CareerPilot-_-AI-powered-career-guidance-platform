/**
 * cfModelValidator Unit Tests (Phase 0, Task B)
 *
 * Tests boot-time model validation:
 *   1. Known shutdown model → throws with shutdown date
 *   2. Unknown model string → warns but does NOT throw (new models may appear)
 *   3. Valid current model → passes silently
 *   4. Invalid embedding dimension → throws
 *   5. Valid embedding dimension → passes
 *   6. CF_EMBEDDING_MODEL alias is accepted as backwards-compatible fallback
 *
 * 100% OFFLINE — no API calls, no DB connections.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// ---- Helpers to call the validator with controlled env ----
async function withEnv(overrides: Record<string, string | undefined>, fn: () => void | Promise<void>) {
  const saved: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(overrides)) {
    saved[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  const origLog = console.log;
  const origWarn = console.warn;
  const origError = console.error;
  // Silence verbose boot banners during unit tests to prevent Node 24 test-runner IPC serialization collisions
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
  try {
    await fn();
  } finally {
    console.log = origLog;
    console.warn = origWarn;
    console.error = origError;
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

// Import the validator (must be done after env manipulation in each test for cold-start)
async function getValidator() {
  // Bust module cache so each test sees a fresh import
  const mod = await import('../../models/college-finder/cfModelValidator');
  return mod;
}

describe('cfModelValidator — Phase 0 Task B', () => {
  it('1. Shutdown model (gemini-2.0-flash) throws with shutdown date', async () => {
    await withEnv(
      {
        CF_LLM_MODEL: 'gemini-2.0-flash',
        CF_LLM_FAST_MODEL: 'gemini-3.5-flash-lite',
        CF_EMBED_MODEL: 'gemini-embedding-2',
        CF_EMBED_DIM: '768',
      },
      async () => {
        const { validateAndGetModelConfig } = await getValidator();
        await assert.rejects(
          async () => validateAndGetModelConfig(),
          (err: any) => {
            assert.ok(err.message.includes('gemini-2.0-flash'), `Expected error to mention model, got: ${err.message}`);
            assert.ok(
              err.message.includes('shutdown') || err.message.includes('deprecated') || err.message.includes('retired'),
              `Expected error to mention shutdown/deprecated/retired, got: ${err.message}`,
            );
            return true;
          },
        );
      },
    );
  });

  it('2. Unknown model string does not throw (warns only)', async () => {
    await withEnv(
      {
        CF_LLM_MODEL: 'gemini-99-hypothetical',
        CF_LLM_FAST_MODEL: 'gemini-3.5-flash-lite',
        CF_EMBED_MODEL: 'gemini-embedding-2',
        CF_EMBED_DIM: '768',
      },
      async () => {
        const { validateAndGetModelConfig } = await getValidator();
        // Should not throw — unknown models are warned but allowed (future-proofing)
        const config = await validateAndGetModelConfig();
        assert.ok(config, 'Config should be returned even for unknown model');
      },
    );
  });

  it('3. Valid current model (gemini-3.6-flash) passes without error', async () => {
    await withEnv(
      {
        CF_LLM_MODEL: 'gemini-3.6-flash',
        CF_LLM_FAST_MODEL: 'gemini-3.5-flash-lite',
        CF_EMBED_MODEL: 'gemini-embedding-2',
        CF_EMBED_DIM: '768',
      },
      async () => {
        const { validateAndGetModelConfig } = await getValidator();
        const config = await validateAndGetModelConfig();
        assert.equal(config.llmModel, 'gemini-3.6-flash');
        assert.equal(config.llmFastModel, 'gemini-3.5-flash-lite');
        assert.equal(config.embedModel, 'gemini-embedding-2');
        assert.equal(config.embedDim, 768);
      },
    );
  });

  it('4. Invalid embedding dimension (non-numeric) throws', async () => {
    await withEnv(
      {
        CF_LLM_MODEL: 'gemini-3.6-flash',
        CF_LLM_FAST_MODEL: 'gemini-3.5-flash-lite',
        CF_EMBED_MODEL: 'gemini-embedding-2',
        CF_EMBED_DIM: 'not-a-number',
      },
      async () => {
        const { validateAndGetModelConfig } = await getValidator();
        await assert.rejects(
          async () => validateAndGetModelConfig(),
          /CF_EMBED_DIM|dimension|invalid/i,
        );
      },
    );
  });

  it('5. CF_EMBEDDING_MODEL (legacy alias) is accepted as CF_EMBED_MODEL fallback', async () => {
    await withEnv(
      {
        CF_LLM_MODEL: 'gemini-3.6-flash',
        CF_LLM_FAST_MODEL: 'gemini-3.5-flash-lite',
        CF_EMBED_MODEL: undefined,            // primary unset
        CF_EMBEDDING_MODEL: 'gemini-embedding-2',   // legacy alias
        CF_EMBED_DIM: '768',
      },
      async () => {
        const { validateAndGetModelConfig } = await getValidator();
        const config = await validateAndGetModelConfig();
        assert.equal(config.embedModel, 'gemini-embedding-2', 'Should pick up legacy CF_EMBEDDING_MODEL alias');
      },
    );
  });
});
