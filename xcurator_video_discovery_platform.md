# Xcurator Video Discovery Platform

**Video Discovery Platform**

**Software Requirements Specification (SRS)**

| | |
|---|---|
| **Document Version** | 1.0 |
| **Status** | Draft |
| **Date** | March 2025 |
| **Prepared By** | XCURATOR Engineering Team |
| **Classification** | Confidential |

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the complete functional and non-functional requirements for XCURATOR, a lightweight metadata-driven video discovery platform. This document serves as the authoritative reference for the development team, system architects, and stakeholders throughout the design, implementation, and testing lifecycle.

### 1.2 Product Overview

XCURATOR is a video discovery platform that curates and organizes video metadata from partner video platforms. Rather than hosting or proxying video content, XCURATOR stores metadata and streams videos directly from their source platforms. This approach minimizes infrastructure costs, avoids content hosting liability, and drives traffic back to original creators and partner platforms.

### 1.3 Scope

The MVP scope of XCURATOR covers the following functional areas:

- Automated metadata scraping from partner platforms
- RESTful API exposing video metadata to the frontend
- Frontend application for video browsing, search, and playback
- Tag-based and performer-based content discovery
- Direct video streaming from partner source URLs

### 1.4 Definitions and Acronyms

| **Term / Acronym** | **Definition** |
|---|---|
| SRS | Software Requirements Specification |
| MVP | Minimum Viable Product |
| API | Application Programming Interface |
| HLS | HTTP Live Streaming — adaptive bitrate streaming protocol |
| VPS | Virtual Private Server |
| ORM | Object-Relational Mapper |
| BullMQ | Redis-backed job queue library for Node.js |
| Drizzle ORM | TypeScript-first SQL ORM used for PostgreSQL access |
| Hono.js | Lightweight web framework for the API server |
| happy-dom | DOM parser used to parse scraped HTML in Node/Bun |
| JIT Validation | Just-In-Time: video URL validation performed at access time |
| DXA | Document Extensible Attribute — unit used in Office XML (1440 DXA = 1 inch) |


### 1.5 References

- XCURATOR Product Requirements Document (PRD) v1.0
- Hono.js Documentation — https://hono.dev
- Drizzle ORM Documentation — https://orm.drizzle.team
- BullMQ Documentation — https://docs.bullmq.io
- Next.js Documentation — https://nextjs.org/docs
- Bun Documentation — https://bun.sh/docs
- PostgreSQL Documentation — https://www.postgresql.org/docs/
- Redis Documentation — https://redis.io/documentation
- Zod Documentation — https://zod.dev
- Winston Documentation — https://github.com/winstonjs/winston#readme
- Shadcn UI Documentation — https://ui.shadcn.com
- Podman Documentation — https://podman.io/docs/
- GitHub Actions Documentation — https://docs.github.com/en/actions
- Sentry Documentation — https://docs.sentry.io/

## 2. Overall System Description

### 2.1 Product Vision

XCURATOR provides a scalable, metadata-driven video discovery experience that operates with minimal infrastructure overhead. By embedding video playback directly from partner sources, the system maintains low operational costs while delivering a powerful discovery interface for users.

### 2.2 Key Value Propositions

**For Users**

- Clean, fast, searchable video discovery experience
- Curated browsing by tags, performers, and categories
- Instant playback via direct partner source streaming

**For Content Partners**

- Increased referral traffic and content exposure
- Promotion through a dedicated discovery interface
- No additional hosting or bandwidth costs

**For XCURATOR**

- Scalable architecture with minimal infrastructure footprint
- Ethical metadata-based aggregation model
- Low operational cost with high potential reach

### 2.3 System Context Diagram

The XCURATOR system consists of the following high-level components interacting with each other and with external systems:

| **Component** | **Role** | **Technology** |
|---|---|---|
| Partner Platforms | Source of video metadata and stream URLs | External (3rd party) |
| Scraper Worker | Crawls partner platforms and extracts metadata | TypeScript / Bun / happy-dom |
| Scraper Scheduler | Enqueues and manages scrape jobs | BullMQ / Redis |
| PostgreSQL Database | Stores all video metadata and relationships | PostgreSQL / Drizzle ORM |
| Redis Queue | Job queue for scraper task orchestration | Redis / BullMQ |
| API Server | Exposes REST endpoints to the frontend | Hono.js / Bun |
| Frontend Application | User-facing discovery and playback interface | Next.js / Shadcn UI |
| Caddy Reverse Proxy | Routes traffic, handles automatic TLS via HTTPS | Caddy |

### 2.4 Assumptions and Dependencies

- Partner platforms will remain accessible and their HTML structure will remain stable enough for scraping.
- Video stream URLs retrieved from partner platforms remain valid for a reasonable time window.
- The production deployment environment is a DigitalOcean VPS with at least 4 vCPU, 16 GB RAM, and 200 GB SSD.
- The Bun JavaScript runtime is available in the deployment environment.
- Proxy credentials (PROXY_USERNAME, PROXY_PASSWORD) are provided via environment variables when proxy rotation is required.

## 3. Functional Requirements

### 3.1 Scraper System

The scraper system is responsible for automatically discovering, crawling, and extracting video metadata from partner platforms. It stores the extracted data in the PostgreSQL database and maintains a persistent crawl state across sessions.

#### 3.1.1 Crawl Queue Management

The scraper maintains two persistent state sets: a queue of URLs pending crawl and a set of already-crawled URLs. These are persisted to JSON files (queue.json, crawled.json) and loaded on startup to support resumable crawling across sessions.

- FR-SCR-001: The scraper SHALL initialize the queue with configurable start URLs when no prior state exists.
- FR-SCR-002: The scraper SHALL persist crawl queue and crawled set to disk after every 5 processed URLs and on shutdown.
- FR-SCR-003: The scraper SHALL skip URLs already present in the crawled set to prevent duplicate processing.
- FR-SCR-004: The scraper SHALL support a CLEAN environment variable to reset crawl state on startup.
- FR-SCR-005: The scraper SHALL detect and distinguish between list/category pages and individual video pages based on URL patterns (e.g., presence of /video in path).

#### 3.1.2 Page Fetching and Request Management

All HTTP requests made by the scraper must support configurable timeouts, proxy rotation, and randomized user-agent selection to avoid detection and rate-limiting by partner platforms.

- FR-SCR-006: The scraper SHALL support loading a list of proxy addresses from a proxies.txt configuration file.
- FR-SCR-007: The scraper SHALL support proxy authentication via PROXY_USERNAME and PROXY_PASSWORD environment variables.
- FR-SCR-008: The scraper SHALL randomly select a proxy from the loaded proxy list for each outbound HTTP request.
- FR-SCR-009: The scraper SHALL support loading a list of user agents from a userAgents.txt file and randomly assign one per request.
- FR-SCR-010: The scraper SHALL enforce a configurable request timeout (default: 60 seconds) using an AbortController signal.
- FR-SCR-011: The scraper SHALL throw an error for HTTP responses with non-2xx status codes.

#### 3.1.3 Retry and Error Handling

Failed requests must be retried using an exponential backoff strategy to handle transient network errors gracefully.

- FR-SCR-012: The scraper SHALL retry failed operations up to a configurable maximum (default: 3 retries).
- FR-SCR-013: The scraper SHALL apply exponential backoff between retry attempts (delay \* 2\^attempt).
- FR-SCR-014: URLs that fail all retry attempts SHALL be added to the crawled set to prevent repeated failure loops across sessions.
- FR-SCR-015: The scraper SHALL log a warning on each retry attempt and an error upon final failure.

#### 3.1.4 Video Page Scraping

Each individual video page is parsed using happy-dom to extract structured metadata. The scraper uses DOM query selectors and JavaScript regex matching on inline script tags to extract embedded player configuration.

The following metadata fields SHALL be extracted from each video page:

| **Field** | **Source / Method** | **Notes** |
|---|---|---|
| title | document.title split on '-' | First segment used |
| videoUrlLow | Inline script regex: html5player.setVideoUrlLow(...) | Low-quality MP4 URL |
| videoUrlHigh | Inline script regex: html5player.setVideoUrlHigh(...) | High-quality MP4 URL |
| videoUrlHls | Inline script regex: html5player.setVideoHLS(...) | HLS manifest URL |
| thumbnailUrl | Inline script regex: html5player.setThumbUrl169(...) | Thumbnail image URL |
| uploaderName | Inline script regex: html5player.setUploaderName(...) | Channel/uploader name |
| videoQuality | DOM selector: .video-hd-mark | HD quality label |
| performers | DOM selector: .video-metadata ul li.model a href | Extracted from href path segment |
| tags | DOM selector: .is-keyword elements | Text content of each tag element |
| duration | DOM selector: .duration | Video duration string |
| views | DOM selector: #v-views .mobile-hide | View count text |
| comments | DOM selector: .comments .badge | Comment count text |
| sourceUrl | Input URL | Unique URL used as deduplication key |

- FR-SCR-016: The scraper SHALL use happy-dom to parse HTML content and expose a DOM API for selector-based extraction.
- FR-SCR-017: The scraper SHALL close and destroy the happy-dom Window object after extraction to free memory.
- FR-SCR-018: The scraper SHALL return null for a video page that fails to parse, allowing retry logic to handle it.

#### 3.1.5 List/Category Page Scraping

List and category pages are crawled to discover individual video URLs and paginated next-page links. Discovered URLs are added to the crawl queue if not already queued or crawled.

- FR-SCR-019: The scraper SHALL extract all video links from list pages using the selector .thumb-block .thumb a.
- FR-SCR-020: The scraper SHALL extract pagination next-page links using the selector .pagination ul .next-page.
- FR-SCR-021: Discovered URLs SHALL be resolved to absolute URLs using the configured base URL.
- FR-SCR-022: Discovered URLs SHALL only be added to the queue if they start with the configured base URL and are not already queued or crawled.

#### 3.1.6 Database Persistence

All scraped video metadata is persisted to PostgreSQL. The scraper uses a prepared statement with conflict resolution to ensure deduplication.

- FR-SCR-023: The scraper SHALL use a prepared INSERT statement with ON CONFLICT(sourceUrl) DO NOTHING to avoid inserting duplicate records.
- FR-SCR-024: Performers and tags arrays SHALL be serialized as JSON strings before insertion.
- FR-SCR-025: The scraper SHALL track the count of successfully saved records and failed/skipped saves and report them at session end.
- FR-SCR-026: SQLITE_CONSTRAINT_UNIQUE errors SHALL be handled gracefully with a warning log rather than a thrown exception.

#### 3.1.7 Graceful Shutdown

- FR-SCR-027: The scraper SHALL handle SIGINT and SIGTERM signals to trigger graceful shutdown.
- FR-SCR-028: On shutdown, the scraper SHALL save the current queue and crawled state to disk before exiting.
- FR-SCR-029: On shutdown, the scraper SHALL close the database connection cleanly.
- FR-SCR-030: On unhandled errors in the main execution loop, the scraper SHALL attempt to save state and close the database before terminating with exit code 1.

### 3.2 API Service

The API service is built with Hono.js running on the Bun runtime. It exposes a RESTful interface that delivers paginated video metadata, search results, and taxonomy data (tags, performers) to the frontend application.

#### 3.2.1 API Endpoints

| **Endpoint** | **Method** | **Description** |
|---|---|---|
| GET /api/videos | GET | Returns paginated list of videos ordered by latest |
| GET /api/videos/:id | GET | Returns full metadata for a single video by ID |
| GET /api/search?q= | GET | Full-text search across video titles, tags, performers |
| GET /api/tags | GET | Returns complete list of tags with video counts |
| GET /api/tags/:tag/videos | GET | Returns paginated videos associated with a specific tag |
| GET /api/performers | GET | Returns paginated list of performers |
| GET /api/performers/:id/videos | GET | Returns paginated videos associated with a performer |

- FR-API-001: All list endpoints SHALL support pagination via page and limit query parameters.
- FR-API-002: The /api/search endpoint SHALL use PostgreSQL full-text search (tsvector/tsquery).
- FR-API-003: All API responses SHALL use JSON content type with consistent response envelope structure.
- FR-API-004: The API SHALL return appropriate HTTP status codes (200, 400, 404, 500).
- FR-API-005: The API SHALL apply input validation to all query parameters to prevent injection.
- FR-API-006: The API SHALL implement rate limiting to prevent abuse.

#### 3.2.2 Just-In-Time Video URL Validation

Since video URLs obtained from partner platforms may expire, the API must validate stream URLs at access time and trigger re-scraping when a URL is found to be stale.

- FR-API-007: When a video is accessed, the API SHALL send an HTTP HEAD request to the stored video URL to verify it is still accessible.
- FR-API-008: If the HEAD request returns a non-2xx response, the API SHALL enqueue a re-scrape job for that video via the BullMQ queue.
- FR-API-009: JIT validation SHALL be performed asynchronously and SHALL NOT block the API response to the client.

### 3.3 Frontend Application

The frontend is built with Next.js and uses Shadcn UI components for a consistent, responsive design. It provides all user-facing pages for video discovery and playback.

#### 3.3.1 Homepage

- FR-FE-001: The homepage SHALL display a feed of the latest videos with thumbnails, titles, and durations.
- FR-FE-002: The homepage SHALL include a random discovery section surfacing videos not shown in the main feed.
- FR-FE-003: The homepage SHALL load within a time consistent with the API response SLA.

#### 3.3.2 Video Page

- FR-FE-004: Each video page SHALL embed the source video player using the stored source URL.
- FR-FE-005: The video page SHALL display all available metadata: title, duration, views, uploader, performers, and tags.
- FR-FE-006: Tags and performer names SHALL be rendered as clickable links navigating to their respective browsing pages.
- FR-FE-007: The video player SHALL prefer the HLS URL when available, falling back to high-quality MP4 and then low-quality MP4.

#### 3.3.3 Search

- FR-FE-008: The search interface SHALL accept free-text queries and display matching video results.
- FR-FE-009: Search queries SHALL be routed to the GET /api/search?q= endpoint.
- FR-FE-010: Search results SHALL display video thumbnails, titles, and durations.

#### 3.3.4 Tag Browsing Pages

- FR-FE-011: A tags index page SHALL list all available tags.
- FR-FE-012: Each tag page SHALL display all videos associated with that tag in paginated form.

#### 3.3.5 Performer Browsing Pages

- FR-FE-013: A performers index page SHALL list all available performers.
- FR-FE-014: Each performer page SHALL display all videos associated with that performer in paginated form.

## 4. Database Requirements

### 4.1 Schema Design

All persistent data is stored in PostgreSQL and accessed via the Drizzle ORM. The following tables constitute the production schema.

#### 4.1.1 videos

| **Column** | **Type** | **Constraints / Notes** |
|---|---|---|
| id | SERIAL | PRIMARY KEY, auto-increment |
| title | TEXT | NOT NULL |
| thumbnail_url | TEXT | |
| video_url_low | TEXT | UNIQUE — deduplication key |
| video_url_high | TEXT | |
| video_url_hls | TEXT | |
| duration | TEXT | |
| views | TEXT | |
| uploader | TEXT | |
| source_url | TEXT | UNIQUE NOT NULL — canonical source identifier |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

#### 4.1.2 tags

| **Column** | **Type** | **Constraints** |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| name | TEXT | UNIQUE NOT NULL |

#### 4.1.3 video_tags

| **Column** | **Type** | **Constraints** |
|---|---|---|
| video_id | INTEGER | FK → videos.id ON DELETE CASCADE |
| tag_id | INTEGER | FK → tags.id ON DELETE CASCADE |

#### 4.1.4 performers

| **Column** | **Type** | **Constraints** |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| name | TEXT | UNIQUE NOT NULL |

#### 4.1.5 video_performers

| **Column** | **Type** | **Constraints** |
|---|---|---|
| video_id | INTEGER | FK → videos.id ON DELETE CASCADE |
| performer_id | INTEGER | FK → performers.id ON DELETE CASCADE |

### 4.2 Indexing Strategy

- An index SHALL be created on videos.title to accelerate title-based full-text search.
- An index SHALL be created on videos.source_url for fast deduplication lookups during scraping.
- An index SHALL be created on videos.uploader for uploader-based filtering.
- A GIN index SHALL be created on a tsvector column (or expression) covering title, tags, and performer names to support full-text search via the API.

## 5. Non-Functional Requirements

### 5.1 Performance

| **Metric** | **Target** | **Notes** |
|---|---|---|
| API response time (p95) | < 200ms | Measured end-to-end at the API layer |
| Database query time (p95) | < 100ms | Measured for all primary query paths |
| Scraper throughput | 5 concurrent workers | Configurable worker concurrency via BullMQ |
| Frontend initial page load | < 3 seconds on LTE | Measured at Lighthouse for homepage |

### 5.2 Scalability

- NFR-SCL-001: The MVP deployment SHALL support an indexed catalog of at least 200,000 videos.
- NFR-SCL-002: The system SHALL sustain 10,000 daily active users on a single VPS deployment without degradation.
- NFR-SCL-003: The scraper worker pool SHALL be horizontally scalable by deploying additional worker containers consuming from the same BullMQ Redis queue.
- NFR-SCL-004: The API server SHALL support horizontal scaling via additional container replicas behind the Caddy reverse proxy.

### 5.3 Reliability

- NFR-REL-001: The scraper SHALL implement exponential backoff retry on all network and parsing failures.
- NFR-REL-002: The crawl state (queue and crawled sets) SHALL be persisted to disk to ensure resumability after unexpected process termination.
- NFR-REL-003: All scraping jobs SHALL be managed through a BullMQ queue to ensure reliable delivery, retries, and visibility into job status.
- NFR-REL-004: The API server SHALL return a 503 response with an appropriate message if the database is temporarily unavailable.

### 5.4 Security

- NFR-SEC-001: All API endpoints SHALL implement rate limiting to prevent denial-of-service and scraping of the XCURATOR API itself.
- NFR-SEC-002: All user-supplied query parameters SHALL be validated and sanitized before use in database queries.
- NFR-SEC-003: Database queries SHALL use parameterized statements (via Drizzle ORM) to prevent SQL injection.
- NFR-SEC-004: Proxy credentials SHALL be loaded exclusively from environment variables and SHALL NOT be hard-coded in source files.
- NFR-SEC-005: The Caddy reverse proxy SHALL handle automatic TLS certificate provisioning and renewal via ACME (Let's Encrypt).

### 5.5 Maintainability

- NFR-MNT-001: All services SHALL emit structured logs via Winston to support centralized log aggregation.
- NFR-MNT-002: An optional Sentry integration SHALL be available for error tracking and alerting.
- NFR-MNT-003: Scraper selectors and configuration values (start URLs, base URL, concurrency, timeouts, retry counts) SHALL be centralized in a single configuration object to simplify maintenance.
- NFR-MNT-004: All services SHALL be containerized with Podman or Docker and managed via a Compose configuration.

## 6. System Architecture

### 6.1 Technology Stack

| **Layer** | **Technology** | **Purpose** |
|---|---|---|
| Runtime | Bun | High-performance JavaScript/TypeScript runtime for all services |
| Scraper | TypeScript, happy-dom, node-fetch, https-proxy-agent | HTML parsing, HTTP requests, proxy tunneling |
| Job Queue | BullMQ, Redis | Distributed job scheduling and retry management |
| Database | PostgreSQL, Drizzle ORM, Drizzle Kit | Persistent storage and schema migrations |
| API | Hono.js | Lightweight REST API framework |
| Frontend | Next.js, Shadcn UI, Tailwind CSS | Server-side rendered user interface |
| Proxy / Gateway | Caddy | Reverse proxy, automatic HTTPS, static file serving |
| Containers | Podman / Docker | Service isolation and deployment packaging |
| Logging | Winston | Structured application logging |
| Error Tracking | Sentry (optional) | Runtime error capture and alerting |

### 6.2 Deployment Architecture

The MVP targets a single DigitalOcean VPS. All services run as containers orchestrated via Docker Compose or a Podman equivalent. The following containers are defined:

| **Container** | **Image/Service** | **Exposed Ports** |
|---|---|---|
| caddy | caddy:2-alpine | 80 (HTTP), 443 (HTTPS) |
| frontend | Custom Next.js build | 3000 (internal) |
| api | Custom Hono.js/Bun build | 8080 (internal) |
| scraper-worker | Custom Bun scraper image | None |
| scheduler | Custom BullMQ scheduler | None |
| postgres | postgres:16-alpine | 5432 (internal) |
| redis | redis:7-alpine | 6379 (internal) |

**Recommended VPS Specifications**

| **Resource** | **Minimum Specification** |
|---|---|
| vCPU | 4 cores |
| RAM | 16 GB |
| Storage | 200 GB SSD |
| OS | Ubuntu 22.04 LTS |
| Provider | DigitalOcean (or equivalent) |

## 7. Scraper Configuration Reference

The scraper is configured via a central configuration object. All environment-sensitive values must be provided via environment variables. The following table documents all configurable parameters:

| **Parameter** | **Default Value** | **Description** |
|---|---|---|
| startUrls | Array of seed URLs | Initial URLs to begin crawling from |
| baseUrl | Platform base URL | Base URL used for resolving relative links and scoping crawl |
| maxRetries | 3 | Maximum number of retry attempts per URL |
| retryDelay | 5000ms | Base delay between retries (exponential backoff applied) |
| timeout | 60000ms | HTTP request timeout per fetch operation |
| queueFilePath | ./config/queue.json | Path to queue persistence file |
| crawledFilePath | ./config/crawled.json | Path to crawled-set persistence file |
| dbFilePath | ./scraped_data.sqlite | SQLite database path (development); PostgreSQL in production |
| proxyFilePath | ./config/proxies.txt | Path to proxy list file (one proxy per line) |
| userAgentFilePath | ./config/userAgents.txt | Path to user-agent list file (one UA per line) |
| PROXY_USERNAME | Environment variable | Proxy authentication username |
| PROXY_PASSWORD | Environment variable | Proxy authentication password |
| CLEAN | Environment variable (true/false) | Set to 'true' to reset crawl state on startup |

## 8. Development Milestones

| **Milestone** | **Deliverables** | **Acceptance Criteria** |
|---|---|---|
| 1 — Infrastructure Setup | VPS provisioned, Caddy configured, Docker Compose defined, PostgreSQL and Redis running | All containers start healthy; Caddy serves a test response with valid HTTPS |
| 2 — Database + API | Drizzle schema applied, migrations run, all API endpoints implemented and returning data | All API endpoints return correct responses with sample data; query time < 100ms |
| 3 — Scraper Integration | Scraper connected to PostgreSQL via Drizzle ORM, BullMQ scheduler operational, proxies and user agents configured | Scraper successfully indexes 10,000+ videos; deduplication works correctly |
| 4 — Frontend Development | All pages implemented in Next.js: homepage, video page, search, tag pages, performer pages | Users can browse, search, and play videos in a browser; all links resolve correctly |
| 5 — Production Hardening | Rate limiting active, input validation complete, Sentry configured, load tested to 10k daily users | System meets all NFRs; uptime > 99.5% over 7-day monitoring window |

## 9. MVP Acceptance Criteria

The XCURATOR MVP is considered complete and ready for production launch when ALL of the following criteria are satisfied:

1. The scraper pipeline successfully indexes a minimum of 200,000 videos from at least one partner platform, with no duplicate source URLs in the database.
2. All seven API endpoints return correct, paginated responses within the 200ms p95 response time target under simulated load.
3. The frontend supports full browse, search, tag navigation, performer navigation, and video playback across desktop and mobile viewports.
4. Video URLs are validated JIT on access; expired URLs trigger an automatic re-scrape job via the BullMQ queue.
5. The scraper recovers gracefully from network failures using exponential backoff retry and resumes from saved state after process restart.
6. The system operates reliably on a single VPS under a simulated load of 10,000 daily users without exceeding performance targets.
7. All API inputs are validated and sanitized; rate limiting is active on all public endpoints.
8. Structured logging is operational; error tracking via Sentry is configured and receiving events.

## 10. Future Enhancements (Phase 2)

The following features are explicitly out of scope for the MVP but are planned for post-launch phases:

| **Feature** | **Description** |
|---|---|
| User Accounts | Registration, login, and session management for personalized experiences |
| Favorites & Playlists | Ability for logged-in users to save and organize videos into playlists |
| Personalized Recommendations | ML-based recommendation engine using view history and tag affinity |
| Ranking Algorithms | Trending, popular, and editorially curated video rankings |
| Analytics Dashboard | Operational metrics for content partners and internal teams |
| Multi-platform Scraping | Expansion of scraper to support multiple partner platform schemas |
| Comments & Ratings | User-generated content layer on top of scraped metadata |
| CDN Integration | CDN caching of thumbnails and metadata for global low-latency delivery |

## Appendix A — Scraper State Machine

The following describes the scraper's URL processing lifecycle:

| **State** | **Transition Condition** | **Next State** |
|---|---|---|
| QUEUED | URL added to queue set | PROCESSING |
| PROCESSING | URL dequeued and not in crawled set | FETCHING |
| FETCHING | HTTP GET request issued | PARSING or RETRY |
| RETRY | Fetch failed, retries remaining | FETCHING (with backoff) |
| FAILED_PERMANENT | Max retries exceeded | CRAWLED (marked to prevent loop) |
| PARSING | HTML received, happy-dom parsing begins | SAVING (video) or DISCOVERING (list) |
| SAVING | MovieData extracted successfully | CRAWLED |
| DISCOVERING | Video links and next-page links extracted | CRAWLED (new links added to QUEUED) |
| CRAWLED | URL added to crawled set | Terminal |

## Appendix B — Environment Variable Reference

| **Variable** | **Required** | **Description** |
|---|---|---|
| PROXY_USERNAME | Conditional | Username for proxy authentication (required if proxies used) |
| PROXY_PASSWORD | Conditional | Password for proxy authentication (required if proxies used) |
| CLEAN | Optional | Set to 'true' to reset queue and crawled state on scraper startup |
| DATABASE_URL | Required | PostgreSQL connection string for production API and scraper |
| REDIS_URL | Required | Redis connection string for BullMQ job queue |
| PORT | Optional | API server listen port (default: 8080) |
| SENTRY_DSN | Optional | Sentry DSN for error tracking integration |