type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

export class ResponseCache<T> {
  private readonly store = new Map<string, CacheEntry<T>>();

  constructor(
    private readonly ttlMs: number,
    private readonly maxEntries: number
  ) {}

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;

    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return undefined;
    }

    return entry.value;
  }

  set(key: string, value: T): void {
    if (this.store.size >= this.maxEntries) {
      const firstKey = this.store.keys().next().value;
      if (firstKey) {
        this.store.delete(firstKey);
      }
    }

    this.store.set(key, {
      value,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  /** Remove a specific entry immediately (e.g. on profile update). */
  delete(key: string): boolean {
    return this.store.delete(key);
  }

  /** Number of currently cached entries (includes expired, use get() to trigger eviction). */
  get size(): number {
    return this.store.size;
  }
}

