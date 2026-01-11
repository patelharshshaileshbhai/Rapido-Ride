import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import { createApp } from './app';
import { Logger } from './utils/logger';
import { connectRedis } from './config/redis';
import { rabbitMQ } from './config/rabbitmq';
import { prisma } from './config/db';
import { socketService } from './socket';
import { allocationWorker } from './workers/allocation.worker';
import { notificationWorker } from './workers/notification.worker';
import { tripMonitorWorker } from './workers/trip-monitor.worker';

const logger = new Logger('Server');
const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        logger.info('Starting initialization...');

        // Connect to services
        logger.info('Connecting to Redis...');
        await connectRedis().catch(err => logger.error('Redis connection failed initially', err));

        logger.info('Connecting to RabbitMQ...');
        await rabbitMQ.connect().catch(err => logger.error('RabbitMQ connection failed initially', err));

        // Check DB
        logger.info('Connecting to Database...');
        await prisma.$connect();
        logger.info('Database connected');

        // Start Workers
        allocationWorker.start();
        notificationWorker.start();
        tripMonitorWorker.start();

        const app = createApp();
        const httpServer = http.createServer(app);

        // Init Socket.io
        socketService.init(httpServer);

        httpServer.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`);
        });

    } catch (error) {
        logger.error('Failed to start server', error);
        process.exit(1);
    }
}

startServer();
