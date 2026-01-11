import { io, Socket } from 'socket.io-client';
import axios from 'axios';

const API_URL = 'http://localhost:3000';
const USER_PHONE = '+919876543210';
const CAPTAIN_PHONE = '+919870000001';

async function main() {
    let userSocket: Socket | null = null;

    try {
        // 1. Login User & Captain
        console.log('1. Logging in...');
        // Register if needed (idempotent-ish)
        try { await axios.post(`${API_URL}/auth/register/user`, { phone: USER_PHONE, email: 'user.socket@test.com', name: 'Socket User' }); } catch { }

        const userRes = await axios.post(`${API_URL}/auth/login/user`, { phone: USER_PHONE });
        const userToken = userRes.data.accessToken;

        try { await axios.post(`${API_URL}/auth/register/captain`, { phone: CAPTAIN_PHONE, email: 'capt.socket@test.com', name: 'Socket Capt', vehiclePlate: 'SKT-01', vehicleModel: 'Bike' }); } catch { }
        const captRes = await axios.post(`${API_URL}/auth/login/captain`, { phone: CAPTAIN_PHONE });
        const captToken = captRes.data.accessToken;

        console.log('   Tokens received.');

        // 2. Connect User Socket
        console.log('2. Connecting User Socket...');
        userSocket = io('http://localhost:3000', {
            auth: { token: userToken }
        });

        await new Promise<void>((resolve, reject) => {
            userSocket!.on('connect', () => {
                console.log('   User Socket Connected:', userSocket!.id);
                resolve();
            });
            userSocket!.on('connect_error', (err) => reject(err));
        });

        // 3. Setup Listener
        console.log('3. Listening for trip_update...');
        const updatePromise = new Promise((resolve) => {
            userSocket!.on('trip_update', (data) => {
                console.log('   EVENT RECEIVED: trip_update', data);
                resolve(data);
            });
        });

        // 4. Create Trip (HTTP)
        console.log('4. Creating Trip...');
        const tripRes = await axios.post(`${API_URL}/trip/request`, {
            pickupLat: 12.9, pickupLng: 77.5,
            dropLat: 13.0, dropLng: 77.6,
            estimatedFare: 100, distance: 10
        }, { headers: { Authorization: `Bearer ${userToken}` } });
        const tripId = tripRes.data.id;

        // 5. Captain Accept (HTTP) determines trigger
        console.log('5. Captain Accepting...');
        // Ensure Captain Online first
        await axios.put(`${API_URL}/captain/status`, { status: 'ONLINE' }, { headers: { Authorization: `Bearer ${captToken}` } });

        await axios.post(`${API_URL}/trip/${tripId}/accept`, {}, { headers: { Authorization: `Bearer ${captToken}` } });
        console.log('   Accepted via HTTP.');

        // 6. Wait for event
        console.log('6. Waiting for Socket Event...');
        await updatePromise;
        console.log('   Socket verification successful.');

        console.log('\n--- SUCCESS: WebSocket Connected & Event Received ---');

    } catch (error: any) {
        console.error('\n--- FAILED ---');
        console.error(error.message);
        if (error.response) console.error(error.response.data);
        process.exit(1);
    } finally {
        if (userSocket) userSocket.close();
    }
}

main();
