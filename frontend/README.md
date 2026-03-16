# XCurator Frontend

Video Discovery Platform Frontend - Next.js SSR application with Tailwind CSS and Shadcn UI.

## Overview

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: Shadcn UI
- **Runtime**: Node.js/Bun

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Homepage with video browsing
│   │   ├── search/
│   │   │   └── page.tsx       # Search results page
│   │   └── video/
│   │       └── [id]/
│   │           └── page.tsx   # Video detail/player page
│   ├── components/
│   │   ├── VideoList.tsx      # Video grid component
│   │   ├── VideoPlayer.tsx    # HLS/MP4 player component
│   │   └── SearchInput.tsx    # Search form component
│   └── lib/
│       └── api.ts            # Backend API client
├── tests/
│   ├── frontend/components/   # Component tests
│   └── e2e/                   # End-to-end tests
├── public/                    # Static assets
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.js
├── .eslintrc.cjs
└── jest.config.js
```

## Installation

```bash
cd frontend
bun install
```

## Development

```bash
# Start development server
bun run dev
# Open http://localhost:3000

# Run linter
bun run lint

# Run tests
bun run test
bun run test:watch

# Run with coverage
bun run test:coverage
```

## Build

```bash
# Build for production
bun run build

# Start production server
bun run start
```

## Features

### User Stories Implemented

1. **Browse Latest Videos** (US1)
   - Homepage displays paginated list of latest videos
   - Video grid with thumbnails, titles, uploader info
   - Pagination controls
   - Click video to watch

2. **Search Videos** (US2)
   - Search bar in header
   - Full-text search across titles, tags, performers
   - Search results page with pagination
   - Real-time filtering

3. **Watch Videos** (US3)
   - Video player with HLS/MP4 support
   - Quality selection (low/high)
   - Video metadata display
   - Link to original source
   - Responsive design for mobile/desktop

## Performance

- **Target**: <3s load time on LTE
- **SSR**: Next.js Server-Side Rendering for SEO
- **Image optimization**: Next.js Image component
- **Code splitting**: Automatic route-based splitting

## Environment Variables

See `.env.example` in project root:
- `NEXT_PUBLIC_API_URL` - Backend API URL (default: http://localhost:3000)

## Testing

- Component tests using React Testing Library
- Unit tests for API utilities
- E2E tests using Playwright
- Target: 80% code coverage

## Accessibility

- Semantic HTML5 elements
- ARIA labels where needed
- Keyboard navigation support
- Color contrast compliance (WCAG AA)
- Mobile-responsive design

## Deployment

Frontend is containerized:
```bash
docker build -t xcurator-frontend .
docker run -p 3000:3000 --env-file .env xcurator-frontend
```

Served behind Caddy reverse proxy (see docker-compose.yml).
