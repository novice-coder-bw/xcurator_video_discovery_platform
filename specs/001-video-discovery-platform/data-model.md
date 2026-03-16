# Data Model: Video Discovery Platform

## Entities

### Video
**Purpose**: Represents a video with metadata scraped from partner sites.

**Fields**:
- id: SERIAL PRIMARY KEY
- title: TEXT NOT NULL
- thumbnail_url: TEXT
- video_url_low: TEXT UNIQUE
- video_url_high: TEXT
- video_url_hls: TEXT
- duration: TEXT
- views: TEXT
- uploader: TEXT
- source_url: TEXT UNIQUE NOT NULL
- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

**Relationships**:
- Many-to-many with Tag via video_tags
- Many-to-many with Performer via video_performers

**Validation Rules**:
- source_url must be unique and valid URL
- At least one video URL (low, high, or hls) required
- Title cannot be empty

### Tag
**Purpose**: Represents content categories or keywords.

**Fields**:
- id: SERIAL PRIMARY KEY
- name: TEXT UNIQUE NOT NULL

**Relationships**:
- Many-to-many with Video via video_tags

**Validation Rules**:
- Name must be unique and non-empty

### Performer
**Purpose**: Represents content creators or actors.

**Fields**:
- id: SERIAL PRIMARY KEY
- name: TEXT UNIQUE NOT NULL

**Relationships**:
- Many-to-many with Video via video_performers

**Validation Rules**:
- Name must be unique and non-empty

### VideoTag (junction)
**Fields**:
- video_id: INTEGER FK videos.id CASCADE
- tag_id: INTEGER FK tags.id CASCADE

### VideoPerformer (junction)
**Fields**:
- video_id: INTEGER FK videos.id CASCADE
- performer_id: INTEGER FK performers.id CASCADE

## State Transitions
- Videos: Created (scraped) → Validated (JIT check) → Invalid (re-scrape triggered)

## Indexing Strategy
- videos.source_url: UNIQUE index
- videos.title: Index for search
- videos.created_at: Index for latest ordering
- GIN index on tsvector for full-text search