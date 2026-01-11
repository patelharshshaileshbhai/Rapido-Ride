"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const rabbitmq_1 = require("../../config/rabbitmq");
const notification_types_1 = require("./notification.types");
const logger_1 = require("../../utils/logger");
const logger = new logger_1.Logger('NotificationService');
class NotificationService {
    constructor() {
        this.QUEUE = 'notification';
    }
    async sendSMS(phone, message) {
        await this.dispatch({
            type: notification_types_1.NotificationType.SMS,
            to: phone,
            body: message
        });
    }
    async sendPush(token, title, body) {
        // In future: use firebaseMessaging.send(...)
        await this.dispatch({
            type: notification_types_1.NotificationType.PUSH,
            to: token,
            subject: title,
            body: body
        });
    }
    async sendEmail(email, subject, body) {
        await this.dispatch({
            type: notification_types_1.NotificationType.EMAIL,
            to: email,
            subject,
            body
        });
    }
    async dispatch(payload) {
        try {
            await rabbitmq_1.rabbitMQ.sendToQueue(this.QUEUE, payload);
            logger.info(`Dispatched ${payload.type} to ${payload.to}`);
        }
        catch (error) {
            logger.error(`Failed to dispatch notification`, error);
        }
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
