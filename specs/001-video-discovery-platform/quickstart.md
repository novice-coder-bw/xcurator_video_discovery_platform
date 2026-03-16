# Quickstart: Video Discovery Platform

## Prerequisites
- Podman or Docker installed
- Git

## Setup
1. Clone repository: `git clone <repo> && cd xcurator-video-discovery-platform`
2. Switch to feature branch: `git checkout 001-video-discovery-platform`
3. Copy environment file: `cp .env.example .env` and fill required variables
4. Start services: `podman-compose up -d`
5. Run migrations: `podman exec api npx drizzle-kit migrate`
6. Access frontend: http://localhost

## Development
- Frontend: `cd frontend && bun run dev`
- API: `cd api && bun run dev`
- Scraper: `cd scraper && bun run scrape`

## Testing
- Run all tests: `bun test`
- Coverage: `bun test --coverage`