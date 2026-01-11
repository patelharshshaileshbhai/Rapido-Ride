import amqp, { Connection, Channel } from 'amqplib';
import dotenv from 'dotenv';
import { Logger } from '../utils/logger';
dotenv.config();

const RABBITMQ_URL = process.env.RABBITMQ_URL;

class RabbitMQService {
    private connection: Connection | null = null;
    private channel: Channel | null = null;
    private isConnected = false;
    private logger = new Logger('RabbitMQ');

    constructor() { }

    async connect() {
        if (this.isConnected && this.channel) return;

        try {
            if (!RABBITMQ_URL) throw new Error('RABBITMQ_URL not found');

            const connection = await amqp.connect(RABBITMQ_URL);
            this.connection = connection as any;

            this.channel = await connection.createChannel();
            this.isConnected = true;

            this.logger.info('RabbitMQ connected');

            connection.on('error', (err: any) => {
                this.logger.error('RabbitMQ connection error', err);
                this.isConnected = false;
                this.reconnect();
            });

            connection.on('close', () => {
                this.logger.warn('RabbitMQ connection closed');
                this.isConnected = false;
                this.reconnect();
            });

        } catch (error) {
            console.error('Failed to connect to RabbitMQ', error);
            this.reconnect();
        }
    }

    private reconnect() {
        setTimeout(() => this.connect(), 5000);
    }

    async createExchange(name: string, type: 'topic' | 'direct' | 'fanout', options = { durable: true }) {
        if (!this.channel) await this.connect();
        await this.channel?.assertExchange(name, type, options);
    }

    async publish(exchange: string, routingKey: string, message: any) {
        if (!this.channel) await this.connect();
        this.channel?.publish(exchange, routingKey, Buffer.from(JSON.stringify(message)));
    }

    async sendToQueue(queue: string, message: any) {
        if (!this.channel) await this.connect();
        await this.channel?.assertQueue(queue, { durable: true });
        this.channel?.sendToQueue(queue, Buffer.from(JSON.stringify(message)));
    }

    async consume(queue: string, onMessage: (content: any, msg: any) => void) {
        if (!this.channel) await this.connect();
        await this.channel?.assertQueue(queue, { durable: true });
        this.channel?.consume(queue, (msg: any) => {
            if (msg) {
                try {
                    this.logger.debug(`[RabbitMQ] Message received on ${queue} `);
                    const content = JSON.parse(msg.content.toString());
                    onMessage(content, msg);
                } catch (err) {
                    console.error('[RabbitMQ] Deserialize error', err);
                    this.channel?.ack(msg); // Ack poison message
                }
            }
        });
    }

    ack(msg: any) {
        if (this.channel) {
            this.channel.ack(msg);
        }
    }
}

export const rabbitMQ = new RabbitMQService();
