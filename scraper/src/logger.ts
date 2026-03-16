import winston from 'winston';

const logLevel = process.env.LOG_LEVEL || 'info';

/**
 * Winston logger configuration for scraper service
 */
export const logger = winston.createLogger({
  level: logLevel,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'xcurator-scraper' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ level, message, timestamp, ...meta }) => {
          const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
          return `${timestamp} [${level}]: ${message} ${metaStr}`;
        })
      ),
    }),
  ],
});

/**
 * Child logger factory for creating service-specific loggers
 */
export const createLogger = (serviceName: string): winston.Logger => {
  return logger.child({ service: `xcurator-${serviceName}` });
};

export default logger;
