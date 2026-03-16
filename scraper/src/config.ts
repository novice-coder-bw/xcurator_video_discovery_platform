import { createLogger } from './logger';

const log = createLogger('scraper-config');

/**
 * Scraper configuration loader
 */
export interface ScraperConfig {
  proxies: string[];
  userAgents: string[];
  timeout: number;
  retries: number;
  backoffMultiplier: number;
  enableProxyRotation: boolean;
}

/**
 * Load proxies from file or environment
 */
export const loadProxies = (): string[] => {
  const proxiesEnv = process.env.PROXIES;
  if (proxiesEnv) {
    return proxiesEnv.split(',').filter((p) => p.trim());
  }

  // In production, read from proxies.txt file
  log.warn('No proxies configured, requests may be blocked');
  return [];
};

/**
 * Load user agents from file or environment
 */
export const loadUserAgents = (): string[] => {
  const defaultAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:122.0) Gecko/20100101 Firefox/122.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1.1 Safari/605.1.15',
  ];

  const agentsEnv = process.env.USER_AGENTS;
  if (agentsEnv) {
    const customAgents = agentsEnv.split('|').filter((a) => a.trim());
    return customAgents.length > 0 ? customAgents : defaultAgents;
  }

  // In production, read from userAgents.txt file
  return defaultAgents;
};

/**
 * Load complete scraper configuration
 */
export const loadScraperConfig = (): ScraperConfig => {
  return {
    proxies: loadProxies(),
    userAgents: loadUserAgents(),
    timeout: parseInt(process.env.SCRAPER_TIMEOUT || '30000', 10),
    retries: parseInt(process.env.SCRAPER_RETRIES || '3', 10),
    backoffMultiplier: parseFloat(process.env.SCRAPER_BACKOFF_MULTIPLIER || '1.5'),
    enableProxyRotation: process.env.PROXY_ROTATION !== 'false',
  };
};

/**
 * Get a random proxy from the pool
 */
export const getRandomProxy = (config: ScraperConfig): string | null => {
  if (!config.enableProxyRotation || config.proxies.length === 0) {
    return null;
  }
  const randomIndex = Math.floor(Math.random() * config.proxies.length);
  return config.proxies[randomIndex] ?? null;
};

/**
 * Get a random user agent from the pool
 */
export const getRandomUserAgent = (config: ScraperConfig): string => {
  const randomIndex = Math.floor(Math.random() * config.userAgents.length);
  return config.userAgents[randomIndex] ?? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
};

export default {
  loadProxies,
  loadUserAgents,
  loadScraperConfig,
  getRandomProxy,
  getRandomUserAgent,
};
