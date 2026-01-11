import { createClient } from 'redis';
import { Logger } from '../utils/logger';
import dotenv from 'dotenv';

dotenv.config();

const REDIS_HOST = process.env.REDIS_HOST;
const REDIS_PORT = process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT, 10) : 6379;
const REDIS_PASSWORD = process.env.REDIS_PASSWORD;
const REDIS_URL = process.env.REDIS_URL;

const logger = new Logger('Redis');

let redis: ReturnType<typeof createClient>;

if (REDIS_URL) {
    redis = createClient({
        url: REDIS_URL
    });
} else {
    const url = `redis://${REDIS_PASSWORD ? `:${REDIS_PASSWORD}@` : ''}${REDIS_HOST}:${REDIS_PORT}`;
    redis = createClient({
        url: url
    });
}

redis.on('error', (err) => {
    logger.error('Redis Client Error:', err);
});

// The 'connect' event listener is now handled within connectRedis for initial connection logging.
// This listener can still be useful for reconnections, but the initial "connected successfully"
// message is now part of the connectRedis function's promise resolution.
redis.on('connect', () => {
    // This will log for reconnections after an initial successful connection
    logger.info('Redis reconnected successfully');
});

export { redis };

export const connectRedis = async () => {
    if (!redis.isOpen) {
        await redis.connect();
    }
};
