# XCurator Backend API

Video Discovery Platform Backend - Hono-based REST API for managing videos, search, and metadata.

## Overview

- **Framework**: Hono.js lightweight HTTP framework
- **Language**: TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Cache**: Redis via BullMQ
- **Logging**: Winston for structured logs
- **Runtime**: Bun

## Project Structure

```
backend/
├── src/
│   ├── db/
│   │   ├── schema.ts          # Drizzle ORM schema definitions
│   │   └── index.ts           # Database connection
│   ├── routes/
│   │   ├── videos.ts          # GET /api/videos endpoints
│   │   └── search.ts          # GET /api/search endpoint
│   ├── services/
│   │   ├── videoService.ts    # Video business logic
│   │   └── cacheService.ts    # Caching layer
│   ├── logger.ts              # Winston logger configuration
│   ├── server.ts              # Hono server setup
│   └── queue.ts               # BullMQ queue configuration
├── tests/
│   ├── backend/routes/        # API route tests
│   └── backend/services/      # Service layer tests
├── package.json
├── tsconfig.json
├── .eslintrc.cjs
└── jest.config.js
```

## Installation

```bash
cd backend
bun install
```

## Development

```bash
# Start development server with hot reload
bun run dev

# Run linter
bun run lint

# Run tests
bun run test
bun run test:watch

# Run with coverage
bun run test:coverage
```

## API Endpoints

### Videos
- `GET /api/videos` - List videos with pagination
- `GET /api/videos/:id` - Get single video

### Search
- `GET /api/search?q=<query>` - Full-text search

### Health
- `GET /health` - Health check endpoint

## Environment Variables

See `.env.example` in project root for required variables:
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `PORT` - Server port (default: 3000)
- `LOG_LEVEL` - Winston log level (default: info)
- `RATE_LIMIT_WINDOW_MS` - Rate limit window in ms
- `RATE_LIMIT_MAX_REQUESTS` - Max requests per window

## Database Migrations

```bash
# Generate new migration
bun run db:push

# Run migrations
bun run db:migrate
```

## Performance

- **Target**: <200ms p95 API response
- **Caching**: Redis-backed response caching for search results
- **Rate limiting**: 100 requests/min per IP
- **Pagination**: Default 20 items/page, max 100

## Testing

- Unit tests for routes and services
- Integration tests for API contracts
- E2E tests using Playwright (placeholder)
- Target: 80% code coverage

## Deployment

Backend is containerized for Podman:
```bash
docker build -t xcurator-backend .
docker run -p 3000:3000 --env-file .env xcurator-backend
```

See `docker-compose.yml` in project root for full orchestration.
