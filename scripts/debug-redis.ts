
import { createClient } from 'redis';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from root
dotenv.config({ path: path.join(__dirname, '../.env') });

const host = process.env.REDIS_HOST;
const port = parseInt(process.env.REDIS_PORT || '14634');
const password = process.env.REDIS_PASSWORD;

console.log(`Testing connection to ${host}:${port}`);

async function testConnection(useSsl: boolean) {
    const protocol = useSsl ? 'rediss' : 'redis';
    const url = `${protocol}://:${password}@${host}:${port}`;
    console.log(`Testing URL: ${protocol}://:***@${host}:${port}`);

    const client = createClient({
        url,
        socket: {
            tls: useSsl,
            rejectUnauthorized: false,
            connectTimeout: 5000,
        }
    });

    client.on('error', (err) => {
        // console.error(`[${protocol}] Error:`, err.message);
    });

    try {
        await client.connect();
        console.log(`[${protocol}] SUCCESS!`);
        await client.quit();
        return true;
    } catch (e: any) {
        console.error(`[${protocol}] FAILED: ${e.message}`);
        return false;
    }
}

async function main() {
    console.log('--- Attempt 1: SSL (Current Config) ---');
    const sslSuccess = await testConnection(true);

    if (!sslSuccess) {
        console.log('\n--- Attempt 2: No SSL ---');
        await testConnection(false);
    }
}

main();
