"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const http_1 = __importDefault(require("http"));
const app_1 = require("./app");
const logger_1 = require("./utils/logger");
const redis_1 = require("./config/redis");
const rabbitmq_1 = require("./config/rabbitmq");
const db_1 = require("./config/db");
const socket_1 = require("./socket");
const allocation_worker_1 = require("./workers/allocation.worker");
const notification_worker_1 = require("./workers/notification.worker");
const trip_monitor_worker_1 = require("./workers/trip-monitor.worker");
const logger = new logger_1.Logger('Server');
const PORT = process.env.PORT || 3000;
async function startServer() {
    try {
        logger.info('Starting initialization...');
        // Connect to services
        logger.info('Connecting to Redis...');
        await (0, redis_1.connectRedis)().catch(err => logger.error('Redis connection failed initially', err));
        logger.info('Connecting to RabbitMQ...');
        await rabbitmq_1.rabbitMQ.connect().catch(err => logger.error('RabbitMQ connection failed initially', err));
        // Check DB
        logger.info('Connecting to Database...');
        await db_1.prisma.$connect();
        logger.info('Database connected');
        // Start Workers
        allocation_worker_1.allocationWorker.start();
        notification_worker_1.notificationWorker.start();
        trip_monitor_worker_1.tripMonitorWorker.start();
        const app = (0, app_1.createApp)();
        const httpServer = http_1.default.createServer(app);
        // Init Socket.io
        socket_1.socketService.init(httpServer);
        httpServer.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`);
        });
    }
    catch (error) {
        logger.error('Failed to start server', error);
        process.exit(1);
    }
}
startServer();
