
import Redis from 'ioredis';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const REDIS_URL = process.env.REDIS_URL;
const REDIS_HOST = process.env.REDIS_HOST;

console.log('REDIS_HOST:', REDIS_HOST);
console.log('REDIS_URL:', REDIS_URL);

async function run() {
    console.log('Creating ioredis client...');
    const redis = new Redis(REDIS_URL || process.env.REDIS_HOST || '');

    redis.on('connect', () => {
        console.log('Make connection...');
    });

    redis.on('ready', () => {
        console.log('SUCCESS: Redis is Ready!');
        redis.quit();
        process.exit(0);
    });

    redis.on('error', (err) => {
        console.error('FAILURE: Redis Error:', err.message);
        redis.quit();
        process.exit(1);
    });

    // Timeout
    setTimeout(() => {
        console.log('Timeout waiting for connection');
        process.exit(1);
    }, 10000);
}

run();
