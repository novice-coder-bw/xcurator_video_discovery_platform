import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';
import { createLogger } from './logger';
import { ScraperConfig, getRandomProxy, getRandomUserAgent } from './config';

const log = createLogger('fetch');

/**
 * Fetch utility with proxy rotation and retry logic
 */
export interface FetchOptions {
  timeout?: number;
  retries?: number;
  backoffMultiplier?: number;
}

/**
 * Delay function for exponential backoff
 */
const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Fetch a URL with automatic proxy rotation and retry logic
 */
export const fetchWithRetry = async (
  url: string,
  config: ScraperConfig,
  options: FetchOptions = {}
): Promise<string> => {
  const timeout = options.timeout ?? config.timeout;
  const maxRetries = options.retries ?? config.retries;
  const backoffMultiplier = options.backoffMultiplier ?? config.backoffMultiplier;

  let lastError: Error | null = null;
  let delay_ms = 1000;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const proxy = getRandomProxy(config);
      const userAgent = getRandomUserAgent(config);

      const agent = proxy ? new HttpsProxyAgent(proxy) : undefined;

      const fetchOptions: any = {
        headers: {
          'User-Agent': userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
        },
        timeout,
      };

      if (agent) {
        fetchOptions.agent = agent;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      try {
        const response = await fetch(url, {
          ...fetchOptions,
          signal: controller.signal as any,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const body = await response.text();
        log.debug(`Successfully fetched ${url}`, { attempt, proxy: !!proxy });
        return body;
      } finally {
        clearTimeout(timeoutId);
      }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      if (attempt < maxRetries) {
        log.warn(`Fetch attempt ${attempt + 1}/${maxRetries + 1} failed for ${url}`, {
          error: lastError.message,
          nextRetryIn: delay_ms,
        });
        await delay(delay_ms);
        delay_ms = Math.floor(delay_ms * backoffMultiplier);
      }
    }
  }

  log.error(`Failed to fetch ${url} after ${maxRetries + 1} attempts`, {
    error: lastError?.message,
  });

  throw lastError ?? new Error(`Failed to fetch ${url}`);
};

/**
 * Validate if a URL is accessible
 */
export const validateUrl = async (
  url: string,
  config: ScraperConfig
): Promise<boolean> => {
  try {
    await fetchWithRetry(url, config, { retries: 1, timeout: 5000 });
    return true;
  } catch {
    return false;
  }
};

export default {
  fetchWithRetry,
  validateUrl,
};
