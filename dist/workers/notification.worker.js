"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationWorker = exports.NotificationWorker = void 0;
const rabbitmq_1 = require("../config/rabbitmq");
const logger_1 = require("../utils/logger");
const logger = new logger_1.Logger('NotificationWorker');
class NotificationWorker {
    async start() {
        logger.info('Starting Notification Worker...');
        await rabbitmq_1.rabbitMQ.consume('notification', async (msg, originalMsg) => {
            if (!msg)
                return;
            try {
                await this.processNotification(msg);
                rabbitmq_1.rabbitMQ.ack(originalMsg);
            }
            catch (err) {
                logger.error('Error processing notification', err);
                rabbitmq_1.rabbitMQ.ack(originalMsg); // Ack to avoid retry loops in MVP
            }
        });
    }
    async processNotification(payload) {
        // Log for verification (In production use real adapter)
        logger.info(`[${payload.type}] To: ${payload.to} | Subject: ${payload.subject || 'N/A'} | Body: ${payload.body}`);
    }
}
exports.NotificationWorker = NotificationWorker;
exports.notificationWorker = new NotificationWorker();
