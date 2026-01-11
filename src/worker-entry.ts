import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import { connectRedis } from './config/redis';
import { rabbitMQ } from './config/rabbitmq';
import { prisma } from './config/db';
import { socketService } from './socket'; // Need socket service for emitting
import { allocationWorker } from './workers/allocation.worker';
import { Logger } from './utils/logger';

const logger = new Logger('WorkerService');

async function startWorker() {
    try {
        logger.info('Initializing Worker Process...');

        // Connect Services
        await connectRedis();
        await rabbitMQ.connect();
        await prisma.$connect();

        // Important: SocketService usually attaches to HTTP Server, but here we only need it for EMITTING (Redis Adapter maybe?)
        // For MVP Single Instance: We can just use the same Redis instance if using Redis Adapter, 
        // OR if running in same process as server.
        // IF running separate process, 'socketService.emitToUser' won't work unless we set up Redis Adapter for Socket.io
        // SO: For MVP, let's run this worker INSIDE `server.ts` to keep it simple and shared memory/instance.
        // BUT: User asked for Phase 4 Workers.
        // SOLUTION: I will implement it as a separate class, but init it in `server.ts` for now.
        // Doing strictly separate process requires Redis Adapter setup for Socket.io which is extra config.

        // Wait, if I run this as a separate script, `socketService.io` will be undefined or new instance.
        // It won't reach clients connected to `server.ts`.

        // DECISION: To properly run as a separate worker, I MUST use `socket.io-redis-adapter`.
        // OR: For simplicity MVP, I will spawn it inside `server.ts` but keep code separate.

        // Let's create this file anyway, but I'll add a comment that it requires Redis Adapter for full potential.
        // For now, I will modify server.ts to run the worker (Turbo Mode Monolith).

        // ... Actually, I'll delete this file and do it in server.ts to guarantee it works without extra complexity.

    } catch (err) {
        logger.error('Worker failed to start', err);
    }
}
// startWorker(); 
