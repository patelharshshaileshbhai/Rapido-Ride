import { rabbitMQ } from '../config/rabbitmq';
import { NotificationPayload } from '../modules/notification/notification.types';
import { Logger } from '../utils/logger';

const logger = new Logger('NotificationWorker');

export class NotificationWorker {
    async start() {
        logger.info('Starting Notification Worker...');
        await rabbitMQ.consume('notification', async (msg, originalMsg) => {
            if (!msg) return;
            try {
                await this.processNotification(msg);
                rabbitMQ.ack(originalMsg);
            } catch (err) {
                logger.error('Error processing notification', err);
                rabbitMQ.ack(originalMsg); // Ack to avoid retry loops in MVP
            }
        });
    }

    private async processNotification(payload: NotificationPayload) {
        // Log for verification (In production use real adapter)
        logger.info(`[${payload.type}] To: ${payload.to} | Subject: ${payload.subject || 'N/A'} | Body: ${payload.body}`);
    }
}

export const notificationWorker = new NotificationWorker();
