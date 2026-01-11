import axios from 'axios';
import fs from 'fs';

const API_URL = 'http://localhost:3000';
const USER_PHONE = '+918888800000';
const CAPTAIN_PHONE = '+918888800001';

async function main() {
    console.log('--- Starting Notification System Verification ---');

    // Clear previous log
    if (fs.existsSync('notification-debug.log')) {
        fs.unlinkSync('notification-debug.log');
    }

    try {
        // 1. Register User (Triggers Welcome SMS)
        console.log('1. Registering User...');
        const email = `user.notify.${Date.now()}@test.com`;
        try {
            await axios.post(`${API_URL}/auth/register/user`, {
                phone: USER_PHONE,
                email: email,
                name: 'Notify User'
            });
            console.log('   User Registered.');
        } catch (e: any) {
            // IF already exists, just login
            console.log('   User likely exists, continuing...');
        }

        // Login
        const userRes = await axios.post(`${API_URL}/auth/login/user`, { phone: USER_PHONE });
        const userToken = userRes.data.accessToken;

        // 2. Register Captain (Triggers Welcome SMS)
        console.log('2. Registering Captain...');
        try {
            await axios.post(`${API_URL}/auth/register/captain`, {
                phone: CAPTAIN_PHONE,
                email: `capt.notify.${Date.now()}@test.com`,
                name: 'Notify Capt',
                vehiclePlate: 'NOT-01',
                vehicleModel: 'Bike'
            });
            console.log('   Captain Registered.');
        } catch (e) {
            console.log('   Captain likely exists, continuing...');
        }

        const captRes = await axios.post(`${API_URL}/auth/login/captain`, { phone: CAPTAIN_PHONE });
        const captToken = captRes.data.accessToken;

        // 3. Setup Trip
        console.log('3. Setting up Trip...');
        // Captain Online
        await axios.put(`${API_URL}/captain/status`, { status: 'ONLINE' }, { headers: { Authorization: `Bearer ${captToken}` } });
        await axios.put(`${API_URL}/captain/location`, { lat: 12.0, lng: 77.0 }, { headers: { Authorization: `Bearer ${captToken}` } });

        // Request Trip
        const tripRes = await axios.post(`${API_URL}/trip/request`, {
            pickupLat: 12.001, pickupLng: 77.001,
            dropLat: 12.1, dropLng: 77.1,
            estimatedFare: 150, distance: 10
        }, { headers: { Authorization: `Bearer ${userToken}` } });
        const tripId = tripRes.data.id;
        console.log('   Trip Requested:', tripId);

        // Accept Trip
        await axios.post(`${API_URL}/trip/${tripId}/accept`, {}, { headers: { Authorization: `Bearer ${captToken}` } });
        console.log('   Trip Accepted.');

        // 4. Complete Trip (Triggers Receipt Email)
        console.log('4. Completing Trip...');
        await axios.put(`${API_URL}/trip/${tripId}/complete`, { finalFare: 160 }, { headers: { Authorization: `Bearer ${captToken}` } });
        console.log('   Trip Completed.');

        // 5. Verify Logs
        console.log('5. Verifying Notification Log...');
        // Give worker a moment
        await new Promise(r => setTimeout(r, 2000));

        if (fs.existsSync('notification-debug.log')) {
            const content = fs.readFileSync('notification-debug.log', 'utf-8');
            console.log('\n--- notification-debug.log Content ---');
            console.log(content);
            console.log('--------------------------------------\n');

            const hasWelcome = content.includes('Type: SMS') || content.includes('Welcome');
            const hasReceipt = content.includes('Type: EMAIL') && content.includes('Receipt');

            if (hasWelcome && hasReceipt) {
                console.log('SUCCESS: All notifications verified.');
            } else {
                console.log('PARTIAL SUCCESS: Check log for missing events.');
            }
        } else {
            console.error('FAILED: Log file not found.');
        }

    } catch (error: any) {
        console.error('TEST FAILED:', error.message);
        if (error.response) console.error(error.response.data);
    }
}

main();
