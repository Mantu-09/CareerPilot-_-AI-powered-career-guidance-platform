/**
 * ViewTrackingService
 * ───────────────────
 * Prevents double-counting view_count on rapid refreshes / paginated loads.
 *
 * Strategy (in-process, no Redis dependency):
 *   - Key = "userId:noteId" (or "ip:noteId" for anonymous)
 *   - A view is counted at most once per key per DEBOUNCE_MS window
 *   - Entries are evicted after TTL_MS to allow legitimate re-views later
 *
 * Limitation: does not survive service restart. Acceptable for Phase 2
 * (view counts are soft metrics, not financial data). If you need persistence
 * later, swap the Map for a Redis SET with EXPIRE.
 */

import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';

const DEBOUNCE_MS = 5 * 60 * 1000;  // 5 minutes

interface ViewEntry {
  at: number; // timestamp ms
}

class ViewTrackingService {
  private seen = new Map<string, ViewEntry>();

  /**
   * Record a view for a note if it hasn't been counted recently for this viewer.
   * Increments notes.view_count in-DB if the view is new.
   *
   * @param noteId    UUID of the note
   * @param viewerKey User ID (authenticated) or IP (anonymous)
   */
  async recordView(noteId: string, viewerKey: string): Promise<void> {
    const key = `${viewerKey}:${noteId}`;
    const now = Date.now();
    const last = this.seen.get(key);

    if (last && now - last.at < DEBOUNCE_MS) {
      // Within debounce window — skip DB increment
      return;
    }

    // Mark as seen first (optimistic) — avoids race on concurrent requests
    this.seen.set(key, { at: now });

    try {
      await sequelize.query(
        'UPDATE notes SET view_count = view_count + 1 WHERE id = :noteId',
        { replacements: { noteId }, type: QueryTypes.UPDATE }
      );
    } catch (err) {
      // Non-fatal — remove optimistic mark so it can retry
      this.seen.delete(key);
      logger.warn(`[ViewTracker] Failed to increment view_count for note ${noteId}: ${(err as Error).message}`);
    }
  }

  /**
   * Purge stale entries (call periodically to prevent memory growth).
   * Only needed for long-running processes with very high traffic.
   */
  purgeExpired(): void {
    const cutoff = Date.now() - DEBOUNCE_MS;
    for (const [key, entry] of this.seen) {
      if (entry.at < cutoff) this.seen.delete(key);
    }
  }
}

export const viewTracker = new ViewTrackingService();

// Purge stale in-memory entries every 10 minutes
setInterval(() => viewTracker.purgeExpired(), 10 * 60 * 1000).unref();

export default viewTracker;