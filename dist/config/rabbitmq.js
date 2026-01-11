"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rabbitMQ = void 0;
const amqplib_1 = __importDefault(require("amqplib"));
const dotenv_1 = __importDefault(require("dotenv"));
const logger_1 = require("../utils/logger");
dotenv_1.default.config();
const RABBITMQ_URL = process.env.RABBITMQ_URL;
class RabbitMQService {
    constructor() {
        this.connection = null;
        this.channel = null;
        this.isConnected = false;
        this.logger = new logger_1.Logger('RabbitMQ');
    }
    async connect() {
        if (this.isConnected && this.channel)
            return;
        try {
            if (!RABBITMQ_URL)
                throw new Error('RABBITMQ_URL not found');
            const connection = await amqplib_1.default.connect(RABBITMQ_URL);
            this.connection = connection;
            this.channel = await connection.createChannel();
            this.isConnected = true;
            this.logger.info('RabbitMQ connected');
            connection.on('error', (err) => {
                this.logger.error('RabbitMQ connection error', err);
                this.isConnected = false;
                this.reconnect();
            });
            connection.on('close', () => {
                this.logger.warn('RabbitMQ connection closed');
                this.isConnected = false;
                this.reconnect();
            });
        }
        catch (error) {
            console.error('Failed to connect to RabbitMQ', error);
            this.reconnect();
        }
    }
    reconnect() {
        setTimeout(() => this.connect(), 5000);
    }
    async createExchange(name, type, options = { durable: true }) {
        if (!this.channel)
            await this.connect();
        await this.channel?.assertExchange(name, type, options);
    }
    async publish(exchange, routingKey, message) {
        if (!this.channel)
            await this.connect();
        this.channel?.publish(exchange, routingKey, Buffer.from(JSON.stringify(message)));
    }
    async sendToQueue(queue, message) {
        if (!this.channel)
            await this.connect();
        await this.channel?.assertQueue(queue, { durable: true });
        this.channel?.sendToQueue(queue, Buffer.from(JSON.stringify(message)));
    }
    async consume(queue, onMessage) {
        if (!this.channel)
            await this.connect();
        await this.channel?.assertQueue(queue, { durable: true });
        this.channel?.consume(queue, (msg) => {
            if (msg) {
                try {
                    this.logger.debug(`[RabbitMQ] Message received on ${queue} `);
                    const content = JSON.parse(msg.content.toString());
                    onMessage(content, msg);
                }
                catch (err) {
                    console.error('[RabbitMQ] Deserialize error', err);
                    this.channel?.ack(msg); // Ack poison message
                }
            }
        });
    }
    ack(msg) {
        if (this.channel) {
            this.channel.ack(msg);
        }
    }
}
exports.rabbitMQ = new RabbitMQService();
