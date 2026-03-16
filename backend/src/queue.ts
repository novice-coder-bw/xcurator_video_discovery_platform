import { Queue, Worker } from 'bullmq';
import { createLogger } from './logger';

const log = createLogger('queue');

// Queue names
export const QUEUES = {
  SCRAPER: 'scraper-jobs',
  VIDEO_VALIDATION: 'video-validation',
} as const;

/**
 * Redis connection configuration
 */
export const getRedisConfig = () => {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  const url = new URL(redisUrl);

  return {
    host: url.hostname,
    port: parseInt(url.port, 10) || 6379,
    password: url.password || undefined,
    db: url.pathname ? parseInt(url.pathname.slice(1), 10) : 0,
  };
};

/**
 * Create a queue for scraper jobs
 */
export const createScraperQueue = (): Queue => {
  const queue = new Queue(QUEUES.SCRAPER, {
    connection: getRedisConfig(),
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: {
        age: 3600, // Keep completed jobs for 1 hour
      },
    },
  });

  queue.on('error', (err) => {
    log.error('Scraper queue error', { error: err.message });
  });

  return queue;
};

/**
 * Create a queue for video validation jobs
 */
export const createVideoValidationQueue = (): Queue => {
  const queue = new Queue(QUEUES.VIDEO_VALIDATION, {
    connection: getRedisConfig(),
    defaultJobOptions: {
      attempts: 2,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: true,
    },
  });

  queue.on('error', (err) => {
    log.error('Video validation queue error', { error: err.message });
  });

  return queue;
};

/**
 * Create a worker to process jobs
 */
export const createWorker = (
  queueName: string,
  processor: (job: any) => Promise<any>
): Worker => {
  const worker = new Worker(queueName, processor, {
    connection: getRedisConfig(),
    concurrency: 5,
  });

  worker.on('completed', (job) => {
    log.debug(`Job ${job.id} completed in queue ${queueName}`);
  });

  worker.on('failed', (job, err) => {
    log.error(`Job ${job?.id} failed in queue ${queueName}`, {
      error: err.message,
      attempts: job?.attemptsMade,
    });
  });

  return worker;
};

export default {
  QUEUES,
  getRedisConfig,
  createScraperQueue,
  createVideoValidationQueue,
  createWorker,
};
