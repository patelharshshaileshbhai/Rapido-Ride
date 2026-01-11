"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const redis_1 = require("./config/redis");
const rabbitmq_1 = require("./config/rabbitmq");
const db_1 = require("./config/db");
const logger_1 = require("./utils/logger");
const logger = new logger_1.Logger('WorkerService');
async function startWorker() {
    try {
        logger.info('Initializing Worker Process...');
        // Connect Services
        await (0, redis_1.connectRedis)();
        await rabbitmq_1.rabbitMQ.connect();
        await db_1.prisma.$connect();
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
    }
    catch (err) {
        logger.error('Worker failed to start', err);
    }
}
// startWorker(); 
