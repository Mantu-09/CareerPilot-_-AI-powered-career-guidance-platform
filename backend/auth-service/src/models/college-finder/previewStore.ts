/**
 * College Finder — In-Memory Import Preview Cache
 *
 * Temporarily caches validated bulk import rows between the preview step
 * and the confirm/commit step.
 *
 * Guarantees:
 *   • Bounded storage: Maximum 50 previews stored concurrently.
 *   • TTL expiry: Previews automatically expire after 10 minutes.
 *   • Automatic cleanup of expired entries on every access.
 *   • Safe single-process in-memory store (Render free tier).
 */

import { randomUUID } from 'crypto';

export interface ImportPreviewItem<T = any> {
  token: string;
  type: 'fees' | 'placements' | 'cutoffs' | 'programmes';
  validRows: T[];
  rejectedRows: Array<{
    rowNumber: number;
    raw: Record<string, any>;
    reason: string;
  }>;
  summary: {
    totalRows: number;
    validCount: number;
    rejectedCount: number;
  };
  createdAt: number;
}

const MAX_PREVIEWS = 50;
const PREVIEW_TTL_MS = 10 * 60 * 1000; // 10 minutes

class PreviewStore {
  private store = new Map<string, ImportPreviewItem>();

  private cleanupExpired(): void {
    const now = Date.now();
    for (const [token, item] of this.store.entries()) {
      if (now - item.createdAt > PREVIEW_TTL_MS) {
        this.store.delete(token);
      }
    }
  }

  public savePreview<T>(
    type: 'fees' | 'placements' | 'cutoffs' | 'programmes',
    validRows: T[],
    rejectedRows: Array<{ rowNumber: number; raw: Record<string, any>; reason: string }>,
  ): ImportPreviewItem<T> {
    this.cleanupExpired();

    // Evict oldest if capacity reached
    if (this.store.size >= MAX_PREVIEWS) {
      let oldestToken: string | null = null;
      let oldestTime = Infinity;
      for (const [token, item] of this.store.entries()) {
        if (item.createdAt < oldestTime) {
          oldestTime = item.createdAt;
          oldestToken = token;
        }
      }
      if (oldestToken) {
        this.store.delete(oldestToken);
      }
    }

    const token = randomUUID();
    const previewItem: ImportPreviewItem<T> = {
      token,
      type,
      validRows,
      rejectedRows,
      summary: {
        totalRows: validRows.length + rejectedRows.length,
        validCount: validRows.length,
        rejectedCount: rejectedRows.length,
      },
      createdAt: Date.now(),
    };

    this.store.set(token, previewItem);
    return previewItem;
  }

  public getPreview<T = any>(token: string): ImportPreviewItem<T> | null {
    this.cleanupExpired();
    const item = this.store.get(token);
    if (!item) return null;
    if (Date.now() - item.createdAt > PREVIEW_TTL_MS) {
      this.store.delete(token);
      return null;
    }
    return item as ImportPreviewItem<T>;
  }

  public consumePreview<T = any>(token: string): ImportPreviewItem<T> | null {
    const item = this.getPreview<T>(token);
    if (item) {
      this.store.delete(token);
    }
    return item;
  }

  public clearAll(): void {
    this.store.clear();
  }

  public get size(): number {
    return this.store.size;
  }
}

export const previewStore = new PreviewStore();
