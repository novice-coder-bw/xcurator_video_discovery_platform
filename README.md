# XCurator - Video Discovery Platform

A modular video discovery platform that aggregates metadata from partner sites, allowing users to browse, search, and watch videos directly from the source.

## 🎯 Overview

XCurator is a full-stack web application built with:
- **Backend**: Hono.js REST API with PostgreSQL
- **Frontend**: Next.js SSR application with Tailwind CSS
- **Scraper**: Metadata extraction service with proxy rotation
- **Infrastructure**: Docker/Podman containerization with Redis and PostgreSQL

**Key Features**:
- Browse latest videos with pagination
- Full-text search across titles, tags, and performers
- Watch videos in multiple quality options
- Proxy-rotated web scraping for metadata
- In-memory caching for performance
- Rate limiting and security headers

## 📋 Project Structure

```
xcurator-video-discovery-platform/
├── backend/                   # REST API server
│   ├── src/
│   │   ├── db/               # Database schema & migrations
│   │   ├── routes/           # API endpoints
│   │   ├── services/         # Business logic
│   │   └── logger.ts         # Winston logging
│   └── tests/
├── frontend/                  # Next.js SSR application
│   ├── src/
│   │   ├── app/              # Next.js App Router pages
│   │   ├── components/       # Reusable React components
│   │   └── lib/              # Utilities & API client
│   └── tests/
├── scraper/                   # Metadata extraction service
│   ├── src/
│   │   ├── scraper.ts        # Main worker
│   │   ├── config.ts         # Configuration
│   │   ├── fetch.ts          # HTTP client with proxies
│   │   └── queue.ts          # Job queue
│   └── tests/
├── tests/                     # E2E tests
├── specs/                     # Feature specifications
├── docker-compose.yml         # Container orchestration
├── .env.example              # Environment template
└── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites
- Bun runtime (>=1.0.0)
- Docker & Docker Compose (for containers)
- PostgreSQL 16 (or use container)
- Redis (or use container)

### Local Development

1. **Clone repository**
```bash
git clone <repository-url>
cd xcurator-video-discovery-platform
```

2. **Setup environment**
```bash
cp .env.example .env
# Edit .env with your settings
```

3. **Start services with Docker Compose**
```bash
docker-compose up -d
```

Services will be available at:
- Backend API: http://localhost:3000
- Frontend: http://localhost:3001
- PostgreSQL: localhost:5432
- Redis: localhost:6379

4. **Backend development**
```bash
cd backend
bun install
bun run dev
# API runs at http://localhost:3000
```

5. **Frontend development**
```bash
cd frontend
bun install
bun run dev
# App runs at http://localhost:3001
```

6. **Scraper development**
```bash
cd scraper
bun install
bun run dev
```

## 📚 API Documentation

### Endpoints

#### Videos
- `GET /api/videos?page=1&limit=20` - List paginated videos
- `GET /api/videos/:id` - Get single video details

#### Search
- `GET /api/search?q=<query>&page=1&limit=20` - Full-text search

#### Tags
- `GET /api/tags?page=1&limit=50` - List all tags
- `GET /api/tags/:tag/videos?page=1&limit=20` - Videos by tag

#### Performers
- `GET /api/performers?page=1&limit=50` - List all performers
- `GET /api/performers/:id/videos?page=1&limit=20` - Videos by performer

#### Health
- `GET /health` - Service health check

### Response Format

All responses follow this format:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

## 🧪 Testing

```bash
# Backend tests
cd backend && bun run test:coverage

# Frontend tests
cd frontend && bun run test:coverage

# Scraper tests
cd scraper && bun run test

# E2E tests (placeholder)
cd tests && bun run test:e2e
```

**Coverage Target**: 80% across all services

## 🏗️ Architecture

### Three-Tier Design
1. **Presentation**: Next.js frontend with React components
2. **API**: Hono REST server with Drizzle ORM
3. **Data**: PostgreSQL database with Drizzle migrations

### Data Flow
1. **Browse**: Frontend fetches `/api/videos` → displays grid
2. **Search**: Frontend posts to `/api/search` → displays results
3. **Watch**: Frontend fetches `/api/videos/:id` → plays video
4. **Scrape**: Scraper extracts metadata → stores in database

### Performance
- **API P95**: <200ms response time
- **Frontend Load**: <3s on LTE
- **Caching**: Redis + in-memory for frequently accessed data
- **Rate Limiting**: 100 req/min per IP

## 🔒 Security

- HTTPS via Caddy reverse proxy
- Rate limiting on all endpoints
- Input validation with Zod schemas
- CORS configuration
- Environment variables for secrets
- No authentication (public API)

## 🚢 Deployment

### Docker Compose (Development)
```bash
docker-compose up -d
```

### Production Deployment
1. Build images:
```bash
docker build -t xcurator-backend backend/
docker build -t xcurator-frontend frontend/
docker build -t xcurator-scraper scraper/
```

2. Deploy with orchestration (Kubernetes, Nomad, etc.)
3. Configure SSL certificates
4. Set production environment variables

### CI/CD Pipeline
GitHub Actions workflow (`.github/workflows/ci-cd.yml`):
- Lint and test all services
- Build Docker images
- Run security scans
- Deploy on main branch

## 📖 Documentation

- [Backend README](backend/README.md) - API implementation details
- [Frontend README](frontend/README.md) - UI components and pages
- [Scraper README](scraper/README.md) - Metadata extraction
- [Specification](specs/001-video-discovery-platform/spec.md) - User requirements
- [Implementation Plan](specs/001-video-discovery-platform/plan.md) - Technical decisions
- [Data Model](specs/001-video-discovery-platform/data-model.md) - Database schema
- [API Contracts](specs/001-video-discovery-platform/contracts/api-contracts.md) - API specifications

## 🛠️ Tech Stack

### Core
- **Language**: TypeScript
- **Runtime**: Bun 1.0+
- **Framework**: Hono (backend), Next.js 14 (frontend)

### Database & Cache
- **Database**: PostgreSQL 16
- **ORM**: Drizzle ORM
- **Cache**: Redis
- **Queue**: BullMQ

### Frontend
- **UI Framework**: React 18
- **Components**: Shadcn UI
- **Styling**: Tailwind CSS
- **SSR**: Next.js Server-Side Rendering

### DevOps
- **Containers**: Docker/Podman
- **Orchestration**: Docker Compose
- **Reverse Proxy**: Caddy
- **Logging**: Winston
- **Testing**: Jest, React Testing Library

## 📊 Performance Metrics

| Metric | Target | Current |
|--------|--------|---------|
| API P95 Response | <200ms | - |
| Frontend Load (LTE) | <3s | - |
| Daily Users | 10k | - |
| Videos Catalog | 200k | - |
| Cache Hit Rate | >60% | - |
| Code Coverage | >80% | - |

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/description`
2. Commit changes: `git commit -am 'Add feature'`
3. Push branch: `git push origin feature/description`
4. Create Pull Request with description

## 📝 License

[Add License Here]

## 📞 Support

For issues and questions:
- GitHub Issues: [Report a bug]
- Discussions: [Ask a question]
- Email: [contact@example.com]

---

**Built with ❤️ by the XCurator Team**
