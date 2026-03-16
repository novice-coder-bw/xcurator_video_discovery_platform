# Research: Video Discovery Platform

## Decisions

- **Runtime**: Bun selected for high-performance JavaScript/TypeScript execution, fast startup, and built-in bundling. Best practice: Use Bun for all services to leverage its speed and compatibility with Node.js ecosystem.
- **Frontend**: Next.js with SSR for SEO and performance. Shadcn UI + Tailwind CSS for consistent, accessible UI. Best practice: Implement responsive design with mobile-first approach.
- **API**: Hono.js for lightweight, fast REST API. Best practice: Use Zod for input validation and consistent JSON responses.
- **Database**: PostgreSQL with Drizzle ORM for type-safe queries. Best practice: Use migrations for schema changes, GIN indexes for full-text search.
- **Queue/Caching**: Redis with BullMQ for job queues. Best practice: Use Redis for caching API responses to meet <200ms targets.
- **Scraping**: happy-dom for HTML parsing, node-fetch with https-proxy-agent for requests. Best practice: Implement exponential backoff, proxy rotation, and user-agent cycling to avoid detection.
- **Containerization**: Podman for OCI-compliant containers. Best practice: Multi-stage builds for optimized images, Compose for orchestration.
- **Logging**: Winston for structured logging. Best practice: Log to stdout/stderr for container compatibility.
- **Reverse Proxy**: Caddy for automatic SSL and load balancing. Best practice: Use Caddyfile for configuration.
- **Configuration**: Environment variables. Best practice: Use .env files for development, validate required vars on startup.
- **Testing**: Jest for unit/integration/e2e. Best practice: Aim for 80% coverage, test API contracts, UI interactions.

## Alternatives Considered

- Runtime: Node.js (slower startup, but more mature ecosystem) vs Bun (faster, but newer).
- ORM: Prisma (more features) vs Drizzle (lighter, type-safe).
- Queue: Custom implementation vs BullMQ (battle-tested).
- UI: Material UI vs Shadcn (more customizable, consistent).

## Rationale

Tech stack chosen for performance, modularity, and alignment with video aggregation domain. Focus on services that can scale independently (scraper, API, frontend).