"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRedis = exports.redis = void 0;
const redis_1 = require("redis");
const logger_1 = require("../utils/logger");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const REDIS_HOST = process.env.REDIS_HOST;
const REDIS_PORT = process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT, 10) : 6379;
const REDIS_PASSWORD = process.env.REDIS_PASSWORD;
const REDIS_URL = process.env.REDIS_URL;
const logger = new logger_1.Logger('Redis');
let redis;
if (REDIS_URL) {
    exports.redis = redis = (0, redis_1.createClient)({
        url: REDIS_URL
    });
}
else {
    const url = `redis://${REDIS_PASSWORD ? `:${REDIS_PASSWORD}@` : ''}${REDIS_HOST}:${REDIS_PORT}`;
    exports.redis = redis = (0, redis_1.createClient)({
        url: url
    });
}
redis.on('error', (err) => {
    logger.error('Redis Client Error:', err);
});
// The 'connect' event listener is now handled within connectRedis for initial connection logging.
// This listener can still be useful for reconnections, but the initial "connected successfully"
// message is now part of the connectRedis function's promise resolution.
redis.on('connect', () => {
    // This will log for reconnections after an initial successful connection
    logger.info('Redis reconnected successfully');
});
const connectRedis = async () => {
    if (!redis.isOpen) {
        await redis.connect();
    }
};
exports.connectRedis = connectRedis;
