import dotenv from 'dotenv';
dotenv.config(); // Load .env from CWD (root)
import { redis, connectRedis } from '../src/config/redis';
import { rabbitMQ } from '../src/config/rabbitmq';
import { Logger } from '../src/utils/logger';

const logger = new Logger('SystemCheck');

async function main() {
    logger.info('Starting System Health Check...');

    // 1. Check Redis
    try {
        await connectRedis();
        await redis.ping();
        logger.info('Redis connection: SUCCESS');
    } catch (err) {
        logger.error('Redis connection: FAILED', err);
    }

    // 2. Check RabbitMQ
    try {
        await rabbitMQ.connect();
        logger.info('RabbitMQ connection: SUCCESS');
    } catch (err) {
        logger.error('RabbitMQ connection: FAILED', err);
    }

    // 3. Check Postgres (via raw connection or Prisma)
    // For now, we will just log that we need to run prisma generate
    logger.info('To verify Postgres, run "npx prisma migrate dev" in packages/database');

    logger.info('System Health Check Completed');
    process.exit(0);
}

main();
