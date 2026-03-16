# Tasks: Video Discovery Platform

**Input**: Design documents from `/specs/001-video-discovery-platform/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are MANDATORY per constitution - include unit, integration, and e2e tests as needed for each user story.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`
- **Frontend**: `frontend/src/`
- **Scraper**: `scraper/src/`
- **Tests**: `tests/` with subdirs

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project root structure with backend/, frontend/, scraper/, tests/ directories
- [ ] T002 Initialize package.json for backend with Bun, Hono, Drizzle, Winston dependencies
- [ ] T003 Initialize package.json for frontend with Next.js, Shadcn UI, Tailwind dependencies
- [ ] T004 Initialize package.json for scraper with Bun, happy-dom, node-fetch, https-proxy-agent, BullMQ dependencies
- [ ] T005 Setup ESLint and TypeScript configuration across all services
- [ ] T006 Create Docker/Podman Compose file for postgres, redis, caddy services
- [ ] T007 Setup environment variables template (.env.example) with required vars

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared infrastructure for all user stories

- [ ] T008 [P] Implement Drizzle schema for videos, tags, performers tables in backend/src/db/schema.ts
- [ ] T009 [P] Create database migration scripts using Drizzle Kit
- [ ] T010 [P] Setup Winston logging configuration in backend/src/logger.ts
- [ ] T011 [P] Implement base Hono API server with CORS, rate limiting in backend/src/server.ts
- [ ] T012 [P] Setup BullMQ queue configuration for scraper jobs in scraper/src/queue.ts
- [ ] T013 [P] Create scraper base configuration loader for proxies, user agents in scraper/src/config.ts
- [ ] T014 [P] Implement base scraper fetch utility with proxy rotation in scraper/src/fetch.ts
- [ ] T015 [P] Setup Next.js base app with Shadcn UI components in frontend/src/
- [ ] T016 [P] Create API client utilities in frontend/src/lib/api.ts

## Phase 3: User Story 1 - Browse Latest Videos (P1)

**Purpose**: Allow users to browse the latest videos on homepage

**Goal**: Users can load homepage and see paginated latest videos

**Independent Test**: Homepage loads videos without search or watch functionality

- [ ] T017 [P] [US1] Implement GET /api/videos endpoint with pagination in backend/src/routes/videos.ts
- [ ] T018 [P] [US1] Create video list component in frontend/src/components/VideoList.tsx
- [ ] T019 [P] [US1] Implement homepage page with video grid in frontend/src/pages/index.tsx
- [ ] T020 [US1] Integrate API client with homepage component
- [ ] T021 [P] [US1] Unit test video list API endpoint in tests/backend/routes/videos.test.ts
- [ ] T022 [P] [US1] Unit test VideoList component in tests/frontend/components/VideoList.test.tsx
- [ ] T023 [US1] Integration test homepage loads videos in tests/e2e/homepage.test.ts

## Phase 4: User Story 2 - Search Videos (P2)

**Purpose**: Allow users to search videos by keywords

**Goal**: Users can enter queries and see matching results

**Independent Test**: Search works without browse or watch

- [ ] T024 [P] [US2] Implement GET /api/search endpoint with full-text search in backend/src/routes/search.ts
- [ ] T025 [P] [US2] Create search input component in frontend/src/components/SearchInput.tsx
- [ ] T026 [P] [US2] Implement search results page in frontend/src/pages/search.tsx
- [ ] T027 [US2] Integrate search with API client
- [ ] T028 [P] [US2] Unit test search API endpoint in tests/backend/routes/search.test.ts
- [ ] T029 [P] [US2] Unit test SearchInput component in tests/frontend/components/SearchInput.test.tsx
- [ ] T030 [US2] Integration test search functionality in tests/e2e/search.test.ts

## Phase 5: User Story 3 - Watch Video (P3)

**Purpose**: Allow users to watch videos directly from source

**Goal**: Users can click videos and play them

**Independent Test**: Video playback works without browse or search

- [ ] T031 [P] [US3] Implement GET /api/videos/:id endpoint in backend/src/routes/videos.ts
- [ ] T032 [P] [US3] Implement JIT URL validation in backend/src/services/videoService.ts
- [ ] T033 [P] [US3] Create video player component in frontend/src/components/VideoPlayer.tsx
- [ ] T034 [P] [US3] Implement video detail page in frontend/src/pages/video/[id].tsx
- [ ] T035 [US3] Integrate video player with API
- [ ] T036 [P] [US3] Unit test video detail API in tests/backend/routes/videos.test.ts
- [ ] T037 [P] [US3] Unit test VideoPlayer component in tests/frontend/components/VideoPlayer.test.tsx
- [ ] T038 [US3] Integration test video playback in tests/e2e/video.test.ts

## Final Phase: Polish & Cross-Cutting Concerns

**Purpose**: Quality improvements and production readiness

- [ ] T039 [P] Implement scraper worker for metadata extraction in scraper/src/scraper.ts
- [ ] T040 [P] Add error handling and logging across all services
- [ ] T041 [P] Implement caching with Redis for API responses
- [ ] T042 [P] Add accessibility features to frontend components
- [ ] T043 [P] Setup CI/CD pipeline with tests and linting
- [ ] T044 [P] Performance optimization and monitoring
- [ ] T045 [P] Documentation and README updates

## Dependencies

User Story 1 (Browse) → User Story 2 (Search) → User Story 3 (Watch)

All stories depend on Phase 1 Setup and Phase 2 Foundational.

## Parallel Execution Examples

**Within US1**: T017 and T018 can run in parallel (API and frontend independent)

**Across Stories**: US1 T019 and US2 T024 can run in parallel after foundational

**Full Parallel**: After setup, run all foundational tasks T008-T016 in parallel

## Implementation Strategy

**MVP Scope**: Complete User Story 1 first for basic video browsing.

**Incremental Delivery**: Each user story delivers independent value.

**Testing First**: Write tests before implementation per constitution.