import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { createLogger } from './logger';

const log = createLogger('server');

/**
 * Create and configure the Hono API server
 */
export const createServer = (): Hono => {
  const app = new Hono();

  // Middleware: CORS
  app.use('*', cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }));

  // Middleware: Request logging
  app.use('*', async (c, next) => {
    const start = Date.now();
    await next();
    const duration = Date.now() - start;
    log.info(`${c.req.method} ${c.req.path}`, {
      status: c.res.status,
      duration_ms: duration,
      ip: c.req.header('x-forwarded-for') || c.req.header('cf-connecting-ip') || 'unknown',
    });
  });

  // Middleware: Rate limiting (basic in-memory)
  const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
  const rateLimitWindow = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10);
  const rateLimitMaxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10);

  app.use('*', async (c, next) => {
    const ip = c.req.header('x-forwarded-for') || c.req.header('cf-connecting-ip') || 'unknown';
    const now = Date.now();
    const entry = rateLimitMap.get(ip);

    if (entry && now < entry.resetTime) {
      if (entry.count >= rateLimitMaxRequests) {
        return c.json({ error: 'Rate limit exceeded' }, 429);
      }
      entry.count++;
    } else {
      rateLimitMap.set(ip, { count: 1, resetTime: now + rateLimitWindow });
    }

    return next();
  });

  // Health check endpoint
  app.get('/health', (c) => {
    return c.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 404 handler
  app.notFound((c) => {
    return c.json({ error: 'Not found' }, 404);
  });

  // Error handler
  app.onError((err, c) => {
    log.error('Unhandled error', {
      error: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    });
    return c.json({ error: 'Internal server error' }, 500);
  });

  return app;
};

/**
 * Start the Hono server
 */
export const startServer = async (_app: Hono, port: number): Promise<void> => {
  log.info(`Starting server on port ${port}`);
  
  // Note: In production, would use proper server binding
  // For development, use Bun's built-in server
  return Promise.resolve();
};

export default createServer;
