import axios from 'axios';
import { prisma } from '../src/config/db';

const API_URL = 'http://localhost:3000';
const USER_PHONE = '+919999900000';

async function main() {
    console.log('--- Starting Trip Monitor Verification ---');

    try {
        // 1. Register/Login User
        console.log('1. Registering User...');
        const email = `user.timeout.${Date.now()}@test.com`;
        let userToken;
        try {
            await axios.post(`${API_URL}/auth/register/user`, {
                phone: USER_PHONE,
                email: email,
                name: 'Timeout User'
            });
        } catch (e) { }

        const userRes = await axios.post(`${API_URL}/auth/login/user`, { phone: USER_PHONE });
        userToken = userRes.data.accessToken;

        // 2. Request Trip
        console.log('2. Requesting Trip...');
        const tripRes = await axios.post(`${API_URL}/trip/request`, {
            pickupLat: 13.0, pickupLng: 78.0,
            dropLat: 13.1, dropLng: 78.1,
            estimatedFare: 200, distance: 15
        }, { headers: { Authorization: `Bearer ${userToken}` } });
        const tripId = tripRes.data.id;
        console.log('   Trip Requested:', tripId);

        // 3. Manually age the trip
        console.log('3. Aging trip to > 5 mins ago...');
        const sixMinutesAgo = new Date(Date.now() - 6 * 60 * 1000);
        await prisma.trip.update({
            where: { id: tripId },
            data: { createdAt: sixMinutesAgo }
        });

        // 4. Wait for Worker (Runs every minute)
        console.log('4. Waiting for worker to run (up to 70s)...');
        await new Promise(r => setTimeout(r, 70000));

        // 5. Verify Status
        const updatedTrip = await prisma.trip.findUnique({ where: { id: tripId } });
        console.log('5. Trip Status:', updatedTrip?.status);

        if (updatedTrip?.status === 'TIMEOUT') {
            console.log('SUCCESS: Trip timed out correctly.');
        } else {
            console.error('FAILED: Trip did not time out.');
        }

    } catch (error: any) {
        console.error('TEST FAILED:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();
