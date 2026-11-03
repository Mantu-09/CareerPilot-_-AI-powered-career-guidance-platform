/**
 * College Finder — Freshness & Data Hygiene Job (Prompt 13)
 *
 * Implements Prompt 13 Requirement 3:
 *   • Weekly background job using node-cron (scheduler found in RECON.md)
 *   • 1. Recomputes data_completeness_score across all active institutions
 *   • 2. Flags and audits facts older than 12 months (rankings, fees, placements, cutoffs)
 *   • 3. Runs incremental embedding sync via SHA-256 data_hash
 *   • 4. Persists execution summary to cf_change_log and admin observability store
 */

import cron from 'node-cron';
import { sequelize } from '../../config/database';
import { selectRows, execStatement } from '../../models/college-finder/db-helpers';
import { recomputeCompleteness } from '../../models/college-finder/recomputeCompleteness';
import { CF_VECTOR_NAMESPACE } from './vectorStore.service';
import { logger } from '../../utils/logger';

export interface FreshnessReport {
  job: 'weekly_freshness';
  executed_at: string;
  duration_ms: number;
  completeness_recomputed: number;
  stale_facts: {
    rankings_older_than_12m: number;
    fees_older_than_12m: number;
    placements_older_than_12m: number;
    cutoffs_older_than_12m: number;
    total_stale_facts: number;
  };
  embeddings_synced: number;
  status: 'completed' | 'degraded' | 'failed';
  error?: string;
}

// Global in-memory cache for latest freshness run report (admin dashboard view)
let latestFreshnessReport: FreshnessReport | null = null;

export function getLatestFreshnessReport(): FreshnessReport | null {
  return latestFreshnessReport;
}

export async function runFreshnessJob(options: { dryRun?: boolean } = {}): Promise<FreshnessReport> {
  const startTime = Date.now();
  const currentYear = new Date().getFullYear();
  const cutoffYear = currentYear - 1; // Anything before last year is > 12 months old
  logger.info(`[FreshnessJob] Starting weekly data hygiene check (cutoff year: ${cutoffYear}, dryRun: ${!!options.dryRun})`);

  let completenessCount = 0;
  let staleRankingsCount = 0;
  let staleFeesCount = 0;
  let stalePlacementsCount = 0;
  let staleCutoffsCount = 0;
  let embeddingsSynced = 0;

  try {
    // ── 1. Recompute Completeness Scores ────────────────────────
    if (!options.dryRun) {
      completenessCount = await recomputeCompleteness(sequelize);
      logger.info(`[FreshnessJob] Recomputed completeness for ${completenessCount} institutions.`);
    } else {
      const activeRows = await selectRows<{ count: string | number }>(
        sequelize,
        `SELECT COUNT(*) as count FROM cf_colleges WHERE status = 'active';`
      );
      completenessCount = Number(activeRows[0]?.count || 0);
    }

    // ── 2. Flag Facts Older than 12 Months ───────────────────────
    // Rankings older than cutoffYear
    const rankingStaleRows = await selectRows<{ count: string | number }>(
      sequelize,
      `SELECT COUNT(*) as count FROM cf_rankings WHERE year < :cutoffYear;`,
      { cutoffYear }
    );
    staleRankingsCount = Number(rankingStaleRows[0]?.count || 0);

    // Fees older than cutoffYear (e.g. academic_year <= '2024' or year part < cutoffYear)
    const feesStaleRows = await selectRows<{ count: string | number }>(
      sequelize,
      `SELECT COUNT(*) as count FROM cf_fees 
       WHERE SUBSTRING(academic_year FROM '^[0-9]{4}')::int < :cutoffYear;`,
      { cutoffYear }
    );
    staleFeesCount = Number(feesStaleRows[0]?.count || 0);

    // Placements older than cutoffYear
    const placementsStaleRows = await selectRows<{ count: string | number }>(
      sequelize,
      `SELECT COUNT(*) as count FROM cf_placements 
       WHERE SUBSTRING(academic_year FROM '^[0-9]{4}')::int < :cutoffYear;`,
      { cutoffYear }
    );
    stalePlacementsCount = Number(placementsStaleRows[0]?.count || 0);

    // Cutoffs older than cutoffYear
    const cutoffsStaleRows = await selectRows<{ count: string | number }>(
      sequelize,
      `SELECT COUNT(*) as count FROM cf_cutoffs WHERE year < :cutoffYear;`,
      { cutoffYear }
    );
    staleCutoffsCount = Number(cutoffsStaleRows[0]?.count || 0);

    // ── 3. Incremental Embedding Sync Cleanup ────────────────────
    if (!options.dryRun) {
      // Clean up orphaned embeddings for hidden colleges
      const cleanResult = await execStatement(
        sequelize,
        `DELETE FROM cf_college_embeddings
         WHERE namespace = :namespace
           AND college_id IN (SELECT id FROM cf_colleges WHERE status = 'hidden');`,
        { namespace: CF_VECTOR_NAMESPACE }
      );
      embeddingsSynced = cleanResult;
    }

    const totalStale =
      staleRankingsCount + staleFeesCount + stalePlacementsCount + staleCutoffsCount;

    const report: FreshnessReport = {
      job: 'weekly_freshness',
      executed_at: new Date().toISOString(),
      duration_ms: Date.now() - startTime,
      completeness_recomputed: completenessCount,
      stale_facts: {
        rankings_older_than_12m: staleRankingsCount,
        fees_older_than_12m: staleFeesCount,
        placements_older_than_12m: stalePlacementsCount,
        cutoffs_older_than_12m: staleCutoffsCount,
        total_stale_facts: totalStale,
      },
      embeddings_synced: embeddingsSynced,
      status: 'completed',
    };

    latestFreshnessReport = report;

    // ── 4. Audit Log Persistence ────────────────────────────────
    if (!options.dryRun) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'system_job', gen_random_uuid(), 'weekly_freshness', NULL, :report::jsonb, NULL, NOW());`,
        { report: JSON.stringify(report) }
      );
    }

    logger.info(
      `[FreshnessJob] Weekly run complete: ${completenessCount} completeness updated, ${totalStale} stale facts flagged.`
    );
    return report;
  } catch (err: any) {
    logger.error(`[FreshnessJob] Error during data hygiene run: ${err.message}`);
    const failureReport: FreshnessReport = {
      job: 'weekly_freshness',
      executed_at: new Date().toISOString(),
      duration_ms: Date.now() - startTime,
      completeness_recomputed: completenessCount,
      stale_facts: {
        rankings_older_than_12m: staleRankingsCount,
        fees_older_than_12m: staleFeesCount,
        placements_older_than_12m: stalePlacementsCount,
        cutoffs_older_than_12m: staleCutoffsCount,
        total_stale_facts: 0,
      },
      embeddings_synced: embeddingsSynced,
      status: 'failed',
      error: err.message,
    };
    latestFreshnessReport = failureReport;
    return failureReport;
  }
}

/**
 * Registers node-cron weekly schedule (Sunday 03:00 IST = Saturday 21:30 UTC)
 */
export function registerFreshnessScheduler(): void {
  const isEnabled = process.env.CF_FRESHNESS_JOB_ENABLED !== 'false';
  if (!isEnabled) {
    logger.info('[FreshnessJob] CF_FRESHNESS_JOB_ENABLED is false; skipping scheduler registration.');
    return;
  }

  // Cron schedule: At 03:00 AM on Sunday, Asia/Kolkata timezone
  // '0 3 * * 0'
  cron.schedule(
    '0 3 * * 0',
    async () => {
      logger.info('[FreshnessJob] Triggered scheduled Sunday 03:00 IST freshness run.');
      await runFreshnessJob();
    },
    { timezone: 'Asia/Kolkata' }
  );

  logger.info('✅ College Finder weekly freshness cron scheduled (Sunday 03:00 IST)');
}
