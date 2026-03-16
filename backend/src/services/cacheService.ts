import { createLogger } from '../logger';

const log = createLogger('cache');

/**
 * In-memory cache service for API responses
 * In production, would use Redis for distributed caching
 */
class CacheService {
  private cache: Map<string, { data: any; expiresAt: number }>;

  constructor() {
    this.cache = new Map();
  }

  /**
   * Get value from cache
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    if (entry.expiresAt < Date.now()) {
      this.cache.delete(key);
      return null;
    }

    log.debug('Cache hit', { key });
    return entry.data as T;
  }

  /**
   * Set value in cache
   */
  set<T>(key: string, value: T, ttlSeconds = 300): void {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.cache.set(key, { data: value, expiresAt });
    log.debug('Cache set', { key, ttl_seconds: ttlSeconds });
  }

  /**
   * Delete value from cache
   */
  delete(key: string): void {
    this.cache.delete(key);
    log.debug('Cache delete', { key });
  }

  /**
   * Clear all cache
   */
  clear(): void {
    const size = this.cache.size;
    this.cache.clear();
    log.info('Cache cleared', { entries_cleared: size });
  }

  /**
   * Get cache stats
   */
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

/**
 * Singleton cache instance
 */
export const cache = new CacheService();

/**
 * Cache middleware factory
 */
export const createCacheMiddleware = (ttlSeconds = 300) => {
  return async (c: any, next: any): Promise<void> => {
    const cacheKey = `${c.req.method}:${c.req.path}?${c.req.query.toString()}`;
    const cached = cache.get(cacheKey);

    if (cached) {
      return c.json(cached, 200);
    }

    await next();

    // Cache successful responses
    if (c.res.status === 200) {
      try {
        const data = await c.res.clone().json();
        cache.set(cacheKey, data, ttlSeconds);
      } catch {
        // If response is not JSON, skip caching
      }
    }
  };
};

export default {
  cache,
  createCacheMiddleware,
};
