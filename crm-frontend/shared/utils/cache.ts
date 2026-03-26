/**
 * Simple TTL Cache for store data
 */
export class MemoryCache<T> {
  private cache = new Map<string, { data: T; timestamp: number }>();
  private ttl: number;

  constructor(ttlMs = 300000) { // Default 5 minutes
    this.ttl = ttlMs;
  }

  set(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() });
    this.evict();
  }

  get(key: string): T | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() - cached.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  private evict(): void {
    if (this.cache.size > 20) { // Max 20 items
      const oldestKey = Array.from(this.cache.keys())[0];
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }
  }

  clear(): void {
    this.cache.clear();
  }
}
