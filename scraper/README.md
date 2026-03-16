# XCurator Scraper

Video Discovery Platform Scraper - Metadata extraction service using happy-dom and proxy rotation.

## Overview

- **Language**: TypeScript
- **Runtime**: Bun
- **Parser**: happy-dom for lightweight HTML parsing
- **HTTP Client**: node-fetch with proxy support
- **Queue**: BullMQ for job processing
- **Logging**: Winston for structured logs

## Project Structure

```
scraper/
├── src/
│   ├── scraper.ts             # Main scraper worker
│   ├── config.ts              # Configuration loader
│   ├── fetch.ts               # HTTP client with proxy rotation
│   ├── logger.ts              # Winston logger
│   └── queue.ts               # BullMQ configuration (shared)
├── tests/
│   └── scraper/               # Scraper tests
├── proxies.txt                # Proxy list (one per line)
├── userAgents.txt             # User agents (one per line)
├── package.json
├── tsconfig.json
├── .eslintrc.cjs
└── jest.config.js
```

## Installation

```bash
cd scraper
bun install
```

## Configuration

### Proxies

Create `proxies.txt` with proxy URLs (one per line):
```
http://proxy1.com:8080
http://proxy2.com:8080
https://proxy3.com:3128
```

Or set `PROXIES` environment variable (comma-separated).

### User Agents

Create `userAgents.txt` with user agent strings (one per line).

Or set `USER_AGENTS` environment variable (pipe-separated).

## Development

```bash
# Start scraper
bun run dev

# Run linter
bun run lint

# Run tests
bun run test
```

## Features

### Proxy Rotation
- Automatic proxy rotation from pool
- Fallback to direct connection if no proxies
- Configurable via environment or files

### Retry Logic
- Exponential backoff for failed requests
- Configurable retry count (default: 3)
- Configurable timeout (default: 30s)

### HTML Parsing
- lightweight happy-dom library
- Efficient CSS selector queries
- Memory-efficient for large pages

### Job Queue
- BullMQ integration with Redis
- Priority queue support
- Automatic retry on failure
- Job persistence

## Environment Variables

- `REDIS_URL` - Redis connection string
- `DATABASE_URL` - PostgreSQL connection string
- `PROXIES` - Comma-separated proxy URLs
- `USER_AGENTS` - Pipe-separated user agent strings
- `SCRAPER_TIMEOUT` - Request timeout in ms (default: 30000)
- `SCRAPER_RETRIES` - Max retry attempts (default: 3)
- `SCRAPER_BACKOFF_MULTIPLIER` - Backoff multiplier (default: 1.5)
- `PROXY_ROTATION` - Enable proxy rotation (default: true)
- `LOG_LEVEL` - Winston log level (default: info)

## API

### Queue Job

```typescript
import { queueScrapeJob } from './scraper';

await queueScrapeJob(queue, 'https://example.com/video', 'normal');
```

### Fetch with Retry

```typescript
import { fetchWithRetry } from './fetch';

const html = await fetchWithRetry(url, config);
```

### Validate URL

```typescript
import { validateUrl } from './fetch';

const isValid = await validateUrl(url, config);
```

## Testing

- Unit tests for configuration loader
- Unit tests for fetch utility
- Mock tests for scraper worker
- Target: 70% code coverage

## Performance

- **Memory**: ~50MB per scraper instance
- **Throughput**: 100+ pages/minute with proxy rotation
- **Concurrency**: Configurable worker concurrency (default: 5)

## Deployment

Scraper runs as background service in container:
```bash
docker build -t xcurator-scraper .
docker run --env-file .env xcurator-scraper
```

Orchestrated via docker-compose.yml.

## Best Practices

1. **Proxy Rotation**: Always rotate proxies to avoid rate limiting
2. **User Agents**: Vary user agents for realistic traffic
3. **Rate Limiting**: Respect target site rate limits with delays
4. **Error Handling**: Log all errors for debugging
5. **Database**: Batch insert metadata for performance

## Troubleshooting

- **Connection refused**: Check Redis and database connections
- **Proxies not working**: Verify proxy URLs and format
- **Timeouts**: Increase `SCRAPER_TIMEOUT` for slow networks
- **OOM**: Reduce `concurrency` or increase memory allocation
