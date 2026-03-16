import { Hono } from 'hono';
import { z } from 'zod';
import { createLogger } from '../logger';

const log = createLogger('videos-route');

// Validation schemas
const paginationSchema = z.object({
  page: z.string().pipe(z.coerce.number().int().positive()).default('1'),
  limit: z.string().pipe(z.coerce.number().int().min(1).max(100)).default('20'),
});

/**
 * Create videos router
 * GET /api/videos - List videos with pagination
 * GET /api/videos/:id - Get single video
 */
export const createVideosRouter = (): Hono => {
  const router = new Hono();

  /**
   * GET /api/videos
   * List all videos with pagination
   * Query: page=1, limit=20
   */
  router.get('/', async (c) => {
    try {
      const query = c.req.query();
      const { page, limit } = paginationSchema.parse(query);

      // TODO: Replace with database query using Drizzle ORM
      // For now, return mock data structure
      const mockVideos = [
        {
          id: 1,
          title: 'Sample Video 1',
          thumbnailUrl: 'https://via.placeholder.com/320x180',
          videoUrlLow: 'https://example.com/video1-low.mp4',
          videoUrlHigh: 'https://example.com/video1-high.mp4',
          videoUrlHls: 'https://example.com/video1.m3u8',
          duration: '12:34',
          views: '1,234',
          uploader: 'Test User',
          sourceUrl: 'https://example.com/video1',
          createdAt: new Date().toISOString(),
        },
      ];

      log.info(`GET /api/videos`, { page, limit, count: mockVideos.length });

      return c.json(
        {
          data: mockVideos,
          pagination: {
            page,
            limit,
            total: mockVideos.length,
          },
        },
        200
      );
    } catch (err) {
      log.error('Error listing videos', {
        error: err instanceof Error ? err.message : String(err),
      });
      return c.json({ error: 'Failed to list videos' }, 500);
    }
  });

  /**
   * GET /api/videos/:id
   * Get a single video by ID
   */
  router.get('/:id', async (c) => {
    try {
      const id = parseInt(c.req.param('id'), 10);

      if (Number.isNaN(id)) {
        return c.json({ error: 'Invalid video ID' }, 400);
      }

      // TODO: Replace with database query using Drizzle ORM
      const mockVideo = {
        id,
        title: `Video ${id}`,
        thumbnailUrl: 'https://via.placeholder.com/320x180',
        videoUrlLow: `https://example.com/video${id}-low.mp4`,
        videoUrlHigh: `https://example.com/video${id}-high.mp4`,
        videoUrlHls: `https://example.com/video${id}.m3u8`,
        duration: '12:34',
        views: '1,234',
        uploader: 'Test User',
        sourceUrl: `https://example.com/video${id}`,
        createdAt: new Date().toISOString(),
      };

      log.info(`GET /api/videos/:id`, { id });

      return c.json({ data: mockVideo }, 200);
    } catch (err) {
      log.error('Error getting video', {
        error: err instanceof Error ? err.message : String(err),
      });
      return c.json({ error: 'Failed to get video' }, 500);
    }
  });

  return router;
};

export default createVideosRouter;
