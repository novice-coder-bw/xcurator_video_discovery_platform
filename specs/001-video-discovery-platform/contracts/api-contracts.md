# API Contracts: Video Discovery Platform

## Endpoints

### GET /api/videos
**Purpose**: Retrieve paginated list of videos ordered by latest.

**Query Params**:
- page: integer (default 1)
- limit: integer (default 20, max 100)

**Response**: JSON array of video objects with pagination metadata.

**Status Codes**: 200 OK, 400 Bad Request, 500 Internal Server Error

### GET /api/videos/:id
**Purpose**: Retrieve full metadata for a single video.

**Path Params**: id (integer)

**Response**: JSON video object.

**Status Codes**: 200 OK, 404 Not Found, 500 Internal Server Error

### GET /api/search
**Purpose**: Full-text search across titles, tags, performers.

**Query Params**:
- q: string (search query)
- page: integer
- limit: integer

**Response**: JSON array of matching videos.

**Status Codes**: 200 OK, 400 Bad Request

### GET /api/tags
**Purpose**: List all tags with video counts.

**Query Params**: page, limit

**Response**: JSON array of tag objects with count.

### GET /api/tags/:tag/videos
**Purpose**: Videos associated with a specific tag.

**Path Params**: tag (string)

**Query Params**: page, limit

**Response**: JSON array of videos.

### GET /api/performers
**Purpose**: List all performers.

**Query Params**: page, limit

**Response**: JSON array of performer objects.

### GET /api/performers/:id/videos
**Purpose**: Videos associated with a performer.

**Path Params**: id (integer)

**Query Params**: page, limit

**Response**: JSON array of videos.

## Response Format
All responses use consistent envelope:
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

## Validation
- All inputs validated with Zod schemas.
- Rate limiting: 100 req/min per IP.
- Authentication: None (public API).