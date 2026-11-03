/**
 * College Finder — Observability, Structured Logging & Usage Metrics (Prompt 13)
 *
 * Implements:
 *   • Real-time in-memory counters for searches, advisor calls, fallback rate, LLM errors,
 *     hallucination-guard rejections, crisis interventions, and latency percentiles.
 *   • Bounded circular reservoir for accurate p50, p90, p95 latency tracking.
 *   • Usage & cost aggregation from cf_ai_usage (token costs for Gemini Flash / Groq).
 *   • Admin-visible observability summary and public health check.
 */

import { selectRows } from '../../models/college-finder/db-helpers';
import { sequelize } from '../../config/database';
import { logger } from '../../utils/logger';

export interface LatencyStats {
  count: number;
  min_ms: number;
  max_ms: number;
  avg_ms: number;
  p50_ms: number;
  p90_ms: number;
  p95_ms: number;
}

export interface ObservabilitySnapshot {
  status: 'healthy' | 'degraded';
  uptime_seconds: number;
  started_at: string;
  counters: {
    searches_total: number;
    smart_searches_total: number;
    advisor_calls_total: number;
    predictor_calls_total: number;
    fallback_total: number;
    llm_errors_total: number;
    hallucination_rejections_total: number;
    crisis_interventions_total: number;
  };
  rates: {
    fallback_rate_pct: number;
    error_rate_pct: number;
    hallucination_rejection_rate_pct: number;
  };
  latency: LatencyStats;
  kill_switches: {
    CF_AI_ENABLED: boolean;
    CF_SEMANTIC_ENABLED: boolean;
    CF_FRESHNESS_JOB_ENABLED: boolean;
  };
}

export interface CostAndUsageSummary {
  total_requests: number;
  total_prompt_tokens: number;
  total_completion_tokens: number;
  total_tokens: number;
  estimated_cost_usd: number;
  estimated_cost_inr: number;
  by_ai_mode: Record<string, { requests: number; prompt_tokens: number; completion_tokens: number }>;
  by_endpoint: Record<string, { requests: number; total_tokens: number }>;
}

class ObservabilityManager {
  private startTime = Date.now();
  private counters = {
    searches_total: 0,
    smart_searches_total: 0,
    advisor_calls_total: 0,
    predictor_calls_total: 0,
    fallback_total: 0,
    llm_errors_total: 0,
    hallucination_rejections_total: 0,
    crisis_interventions_total: 0,
  };

  // Circular reservoir for rolling latency measurements (max 1,000 samples)
  private readonly MAX_LATENCY_SAMPLES = 1000;
  private latencySamples: number[] = [];

  public increment(counter: keyof typeof this.counters, amount = 1): void {
    if (this.counters[counter] !== undefined) {
      this.counters[counter] += amount;
    }
  }

  public recordLatency(durationMs: number): void {
    if (typeof durationMs !== 'number' || durationMs < 0 || isNaN(durationMs)) return;
    if (this.latencySamples.length >= this.MAX_LATENCY_SAMPLES) {
      this.latencySamples.shift();
    }
    this.latencySamples.push(durationMs);
  }

  public getLatencyStats(): LatencyStats {
    if (this.latencySamples.length === 0) {
      return { count: 0, min_ms: 0, max_ms: 0, avg_ms: 0, p50_ms: 0, p90_ms: 0, p95_ms: 0 };
    }

    const sorted = [...this.latencySamples].sort((a, b) => a - b);
    const count = sorted.length;
    const min_ms = sorted[0];
    const max_ms = sorted[count - 1];
    const sum = sorted.reduce((acc, val) => acc + val, 0);
    const avg_ms = Math.round(sum / count);

    const p50_ms = sorted[Math.floor(count * 0.5)];
    const p90_ms = sorted[Math.floor(count * 0.9)];
    const p95_ms = sorted[Math.floor(count * 0.95)] || max_ms;

    return { count, min_ms, max_ms, avg_ms, p50_ms, p90_ms, p95_ms };
  }

  public getSnapshot(): ObservabilitySnapshot {
    const totalAiRequests = this.counters.advisor_calls_total + this.counters.smart_searches_total;
    const fallback_rate_pct = totalAiRequests > 0
      ? parseFloat(((this.counters.fallback_total / totalAiRequests) * 100).toFixed(2))
      : 0;
    const error_rate_pct = totalAiRequests > 0
      ? parseFloat(((this.counters.llm_errors_total / totalAiRequests) * 100).toFixed(2))
      : 0;
    const hallucination_rejection_rate_pct = this.counters.advisor_calls_total > 0
      ? parseFloat(((this.counters.hallucination_rejections_total / this.counters.advisor_calls_total) * 100).toFixed(2))
      : 0;

    const cfAiEnabled = process.env.CF_AI_ENABLED !== 'false';
    const cfSemanticEnabled = process.env.CF_SEMANTIC_ENABLED !== 'false';
    const cfFreshnessEnabled = process.env.CF_FRESHNESS_JOB_ENABLED !== 'false';

    return {
      status: !cfAiEnabled || !cfSemanticEnabled ? 'degraded' : 'healthy',
      uptime_seconds: Math.floor((Date.now() - this.startTime) / 1000),
      started_at: new Date(this.startTime).toISOString(),
      counters: { ...this.counters },
      rates: {
        fallback_rate_pct,
        error_rate_pct,
        hallucination_rejection_rate_pct,
      },
      latency: this.getLatencyStats(),
      kill_switches: {
        CF_AI_ENABLED: cfAiEnabled,
        CF_SEMANTIC_ENABLED: cfSemanticEnabled,
        CF_FRESHNESS_JOB_ENABLED: cfFreshnessEnabled,
      },
    };
  }

  public reset(): void {
    this.startTime = Date.now();
    this.counters = {
      searches_total: 0,
      smart_searches_total: 0,
      advisor_calls_total: 0,
      predictor_calls_total: 0,
      fallback_total: 0,
      llm_errors_total: 0,
      hallucination_rejections_total: 0,
      crisis_interventions_total: 0,
    };
    this.latencySamples = [];
  }
}

export const observability = new ObservabilityManager();

/**
 * Calculates token usage and estimated API cost from cf_ai_usage table.
 * Standard Gemini 2.0 Flash pricing:
 *   Prompt: $0.10 per 1,000,000 tokens ($0.0000001 / token)
 *   Completion: $0.40 per 1,000,000 tokens ($0.0000004 / token)
 * INR Conversion: 1 USD = 86 INR
 */
export async function getCostAndUsageSummary(): Promise<CostAndUsageSummary> {
  const emptySummary: CostAndUsageSummary = {
    total_requests: 0,
    total_prompt_tokens: 0,
    total_completion_tokens: 0,
    total_tokens: 0,
    estimated_cost_usd: 0,
    estimated_cost_inr: 0,
    by_ai_mode: {},
    by_endpoint: {},
  };

  try {
    const rows = await selectRows<{
      ai_mode: string;
      endpoint: string;
      prompt_tokens: string | number;
      completion_tokens: string | number;
      total_tokens: string | number;
    }>(
      sequelize,
      `SELECT ai_mode, endpoint, prompt_tokens, completion_tokens, total_tokens
       FROM cf_ai_usage;`
    );

    let totalPrompt = 0;
    let totalCompletion = 0;
    let totalTokens = 0;
    const byMode: Record<string, { requests: number; prompt_tokens: number; completion_tokens: number }> = {};
    const byEndpoint: Record<string, { requests: number; total_tokens: number }> = {};

    for (const r of rows) {
      const p = Number(r.prompt_tokens) || 0;
      const c = Number(r.completion_tokens) || 0;
      const t = Number(r.total_tokens) || 0;

      totalPrompt += p;
      totalCompletion += c;
      totalTokens += t;

      const mode = r.ai_mode || 'unknown';
      if (!byMode[mode]) {
        byMode[mode] = { requests: 0, prompt_tokens: 0, completion_tokens: 0 };
      }
      byMode[mode].requests++;
      byMode[mode].prompt_tokens += p;
      byMode[mode].completion_tokens += c;

      const ep = r.endpoint || 'general';
      if (!byEndpoint[ep]) {
        byEndpoint[ep] = { requests: 0, total_tokens: 0 };
      }
      byEndpoint[ep].requests++;
      byEndpoint[ep].total_tokens += t;
    }

    // Pricing estimation
    const promptCostUsd = (totalPrompt / 1000000) * 0.10;
    const completionCostUsd = (totalCompletion / 1000000) * 0.40;
    const totalCostUsd = parseFloat((promptCostUsd + completionCostUsd).toFixed(5));
    const totalCostInr = parseFloat((totalCostUsd * 86).toFixed(2));

    return {
      total_requests: rows.length,
      total_prompt_tokens: totalPrompt,
      total_completion_tokens: totalCompletion,
      total_tokens: totalTokens,
      estimated_cost_usd: totalCostUsd,
      estimated_cost_inr: totalCostInr,
      by_ai_mode: byMode,
      by_endpoint: byEndpoint,
    };
  } catch (err: any) {
    logger.warn(`[Observability] Could not query cf_ai_usage: ${err.message}`);
    return emptySummary;
  }
}
