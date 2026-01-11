import { io, Socket } from 'socket.io-client';
import axios from 'axios';

const API_URL = 'http://localhost:3000';
const USER_PHONE = '+919999911111';
const CAPTAIN_PHONE = '+919999922222';

async function main() {
    let captSocket: Socket | null = null;

    try {
        // 1. Login User & Captain
        console.log('1. Logging in...');
        try { await axios.post(`${API_URL}/auth/register/user`, { phone: USER_PHONE, email: 'user.worker@test.com', name: 'Work User' }); } catch { }
        const userRes = await axios.post(`${API_URL}/auth/login/user`, { phone: USER_PHONE });
        const userToken = userRes.data.accessToken;

        try { await axios.post(`${API_URL}/auth/register/captain`, { phone: CAPTAIN_PHONE, email: 'capt.worker@test.com', name: 'Work Capt', vehiclePlate: 'WRK-01', vehicleModel: 'Bike' }); } catch { }
        const captRes = await axios.post(`${API_URL}/auth/login/captain`, { phone: CAPTAIN_PHONE });
        const captToken = captRes.data.accessToken;

        console.log('   Tokens received.');

        // 2. Setup Captain: Online & Location
        console.log('2. Setting Captain to ONLINE and Location...');
        await axios.put(`${API_URL}/captain/status`, { status: 'ONLINE' }, { headers: { Authorization: `Bearer ${captToken}` } });
        await axios.put(`${API_URL}/captain/location`, { lat: 12.98, lng: 77.60 }, { headers: { Authorization: `Bearer ${captToken}` } });
        console.log('   Captain Online at 12.98, 77.60');

        // 3. Connect Captain Socket
        console.log('3. Connecting Captain Socket...');
        captSocket = io('http://localhost:3000', {
            auth: { token: captToken }
        });

        await new Promise<void>((resolve, reject) => {
            captSocket!.on('connect', () => {
                console.log('   Captain Socket Connected:', captSocket!.id);
                resolve();
            });
            captSocket!.on('connect_error', (err) => reject(err));
        });

        captSocket!.onAny((event, ...args) => {
            console.log(`   [Socket] Received Event: ${event}`, args);
        });

        // 4. Listen for ride_offer
        console.log('4. Listening for ride_offer...');
        const offerPromise = new Promise((resolve) => {
            captSocket!.on('ride_offer', (data) => {
                console.log('   EVENT RECEIVED: ride_offer', data);
                resolve(data);
            });
        });

        // 5. User Requests Ride (Nearby)
        console.log('5. User Requesting Ride...');
        // Request near 12.98, 77.60
        await axios.post(`${API_URL}/trip/request`, {
            pickupLat: 12.981, pickupLng: 77.601,
            dropLat: 13.0, dropLng: 77.7,
            estimatedFare: 200, distance: 12
        }, { headers: { Authorization: `Bearer ${userToken}` } });
        console.log('   Trip Requested (should trigger Worker).');

        // 6. Wait for event
        console.log('6. Waiting for Worker to process...');
        await offerPromise;
        console.log('   Allocation verification successful.');

        console.log('\n--- SUCCESS: Allocation Worker Verified ---');

    } catch (error: any) {
        console.error('\n--- FAILED ---');
        console.error(error.message);
        if (error.response) console.error(error.response.data);
        process.exit(1);
    } finally {
        if (captSocket) captSocket.close();
    }
}

main();
