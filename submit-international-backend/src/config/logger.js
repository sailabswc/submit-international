import winston from 'winston';
import fs from 'node:fs';
import path from 'node:path';

const { combine, timestamp, json, printf, colorize } = winston.format;

const isDev = process.env.NODE_ENV !== 'production';

// Installed applications must never write logs beneath Program Files.
// Electron supplies LOG_DIR inside the user's writable application-data directory.
const logDirectory = process.env.LOG_DIR || path.join(process.cwd(), 'logs');
fs.mkdirSync(logDirectory, { recursive: true });

// Custom format for development
const devFormat = printf(({ level, message, timestamp, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `${timestamp} [${level}]: ${message}${metaStr}`;
});

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (isDev ? 'debug' : 'info'),
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    isDev ? combine(colorize(), devFormat) : json()
  ),
  defaultMeta: { service: 'submit-international-backend' },
  transports: [
    // Console output
    new winston.transports.Console(),

    // File output
    new winston.transports.File({
      filename: path.join(logDirectory, 'error.log'),
      level: 'error',
      maxsize: 5242880,
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(logDirectory, 'combined.log'),
      maxsize: 5242880,
      maxFiles: 14,
    }),
  ],
});

export default logger;
