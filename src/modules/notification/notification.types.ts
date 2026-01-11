export enum NotificationType {
    SMS = 'SMS',
    EMAIL = 'EMAIL',
    PUSH = 'PUSH'
}

export interface NotificationPayload {
    type: NotificationType;
    to: string; // phone, email, or device token
    subject?: string;
    body: string;
    metadata?: Record<string, any>;
}
