import axios from 'axios';

const API_URL = 'http://localhost:3000';
const USER_PHONE = '+919876543210';
const CAPTAIN_PHONE = '+919870000001';

async function main() {
    try {
        // --- LOGIN ---
        console.log('0. Registering User (if needed)...');
        try {
            await axios.post(`${API_URL}/auth/register/user`, {
                phone: USER_PHONE,
                email: 'user.trip@example.com',
                name: 'Trip User'
            });
        } catch { }

        console.log('1. Logging in User and Captain...');
        const userLogin = await axios.post(`${API_URL}/auth/login/user`, { phone: USER_PHONE });
        const userToken = userLogin.data.accessToken;

        // Ensure captain is registered (might have failed in prev script if db reset)
        // We assume captain exists from previous test, if not, login 404s.
        // Let's safe register captain again just in case
        try {
            await axios.post(`${API_URL}/auth/register/captain`, {
                phone: CAPTAIN_PHONE,
                email: 'captain.trip@example.com',
                name: 'Captain Trip',
                vehiclePlate: 'KA-TRIP-001',
                vehicleModel: 'Honda'
            });
        } catch { }

        const captainLogin = await axios.post(`${API_URL}/auth/login/captain`, { phone: CAPTAIN_PHONE });
        const captainToken = captainLogin.data.accessToken;
        console.log('   Tokens received.');

        // --- SETUP CAPTAIN ---
        console.log('2. Setting Captain ONLINE...');
        await axios.put(`${API_URL}/captain/status`, { status: 'ONLINE' }, { headers: { Authorization: `Bearer ${captainToken}` } });

        // --- REQUEST RIDE ---
        console.log('3. User Requesting Ride...');
        const tripRes = await axios.post(`${API_URL}/trip/request`, {
            pickupLat: 12.9716, pickupLng: 77.5946, pickupAddress: 'MG Road, Bangalore',
            dropLat: 12.9352, dropLng: 77.6245, dropAddress: 'Koramangala, Bangalore',
            estimatedFare: 150, distance: 5.5
        }, { headers: { Authorization: `Bearer ${userToken}` } });

        const tripId = tripRes.data.id;
        console.log('   Trip Created. ID:', tripId);
        console.log('   Status:', tripRes.data.status);

        // --- CAPTAIN SEARCH ---
        console.log('4. Captain Searching for Nearby Requests...');
        // Captain at same location
        const nearbyRes = await axios.get(`${API_URL}/trip/nearby/requests`, {
            params: { lat: 12.9716, lng: 77.5946 },
            headers: { Authorization: `Bearer ${captainToken}` }
        });

        console.log('   Nearby Requests Found:', nearbyRes.data.length);
        const foundTrip = nearbyRes.data.find((t: any) => t.id === tripId);
        if (!foundTrip) {
            throw new Error('Created trip not found in nearby search!');
        }
        console.log('   Target Trip Found in list.');

        // --- ACCEPT RIDE ---
        console.log('5. Captain Accepting Ride...');
        const acceptRes = await axios.post(`${API_URL}/trip/${tripId}/accept`, {}, {
            headers: { Authorization: `Bearer ${captainToken}` }
        });

        console.log('   Ride Accepted.');
        console.log('   New Status:', acceptRes.data.status);
        console.log('   Assigned Captain:', acceptRes.data.captainId);

        if (acceptRes.data.status !== 'ACCEPTED') {
            throw new Error('Trip status is not ACCEPTED');
        }

        console.log('\n--- SUCCESS: Trip Flow Verified ---');

    } catch (error: any) {
        console.error('\n--- FAILED ---');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error(error.message);
        }
        process.exit(1);
    }
}

main();
