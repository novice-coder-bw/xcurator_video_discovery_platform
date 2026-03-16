import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { createLogger } from '../logger';

const log = createLogger('database');

/**
 * Database connection and setup
 */

let db: ReturnType<typeof drizzle> | null = null;
let client: ReturnType<typeof postgres> | null = null;

/**
 * Initialize database connection
 */
export const initializeDatabase = async (): Promise<void> => {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable not set');
  }

  log.info('Initializing database connection');

  // Create postgres client
  client = postgres(databaseUrl, {
    max: 20,
    idle_timeout: 30,
  });

  // Create drizzle orm instance
  db = drizzle(client);

  log.info('Database connected successfully');
};

/**
 * Get database instance
 */
export const getDatabase = (): ReturnType<typeof drizzle> => {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
};

/**
 * Close database connection
 */
export const closeDatabase = async (): Promise<void> => {
  if (client) {
    log.info('Closing database connection');
    await client.end();
    db = null;
    client = null;
  }
};

export default {
  initializeDatabase,
  getDatabase,
  closeDatabase,
};
