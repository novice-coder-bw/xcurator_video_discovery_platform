import { Hono } from 'hono';
import { z } from 'zod';
import { createLogger } from '../logger';

const log = createLogger('search-route');

// Validation schemas
const searchSchema = z.object({
  q: z.string().min(1, 'Search query required'),
  page: z.string().pipe(z.coerce.number().int().positive()).default('1'),
  limit: z.string().pipe(z.coerce.number().int().min(1).max(100)).default('20'),
});

/**
 * Create search router
 * GET /api/search - Full-text search across videos, tags, performers
 */
export const createSearchRouter = (): Hono => {
  const router = new Hono();

  /**
   * GET /api/search
   * Full-text search across titles, tags, performers
   * Query: q=<search_term>, page=1, limit=20
   */
  router.get('/', async (c) => {
    try {
      const query = c.req.query();
      const { q, page, limit } = searchSchema.parse(query);

      // TODO: Replace with actual full-text search using Drizzle + PostgreSQL GIN index
      // For now, return mock data structure
      const mockResults = [
        {
          id: 1,
          title: `Video matching "${q}"`,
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

      log.info(`GET /api/search`, { q, page, limit, results: mockResults.length });

      return c.json(
        {
          data: mockResults,
          pagination: {
            page,
            limit,
            total: mockResults.length,
          },
        },
        200
      );
    } catch (err) {
      if (err instanceof z.ZodError) {
        log.warn('Search validation error', { errors: err.errors });
        return c.json({ error: 'Invalid search parameters' }, 400);
      }
      log.error('Error searching videos', {
        error: err instanceof Error ? err.message : String(err),
      });
      return c.json({ error: 'Failed to search videos' }, 500);
    }
  });

  return router;
};

export default createSearchRouter;
