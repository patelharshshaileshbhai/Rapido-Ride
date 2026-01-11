import { rabbitMQ } from '../../config/rabbitmq';
import { NotificationPayload, NotificationType } from './notification.types';
import { Logger } from '../../utils/logger';

const logger = new Logger('NotificationService');

export class NotificationService {
    private readonly QUEUE = 'notification';

    async sendSMS(phone: string, message: string) {
        await this.dispatch({
            type: NotificationType.SMS,
            to: phone,
            body: message
        });
    }

    async sendPush(token: string, title: string, body: string) {
        // In future: use firebaseMessaging.send(...)
        await this.dispatch({
            type: NotificationType.PUSH,
            to: token,
            subject: title,
            body: body
        });
    }

    async sendEmail(email: string, subject: string, body: string) {
        await this.dispatch({
            type: NotificationType.EMAIL,
            to: email,
            subject,
            body
        });
    }

    private async dispatch(payload: NotificationPayload) {
        try {
            await rabbitMQ.sendToQueue(this.QUEUE, payload);
            logger.info(`Dispatched ${payload.type} to ${payload.to}`);
        } catch (error) {
            logger.error(`Failed to dispatch notification`, error);
        }
    }
}

export const notificationService = new NotificationService();
