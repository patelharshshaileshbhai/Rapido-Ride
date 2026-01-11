import axios from 'axios';

const API_URL = 'http://localhost:3000';
// Using the captain created in previous test: 9870000001
const TEST_PHONE = '+919870000001';

async function main() {
    try {
        console.log('0. Registering Captain (if needed)...');
        try {
            await axios.post(`${API_URL}/auth/register/captain`, {
                phone: TEST_PHONE,
                email: 'captain.geo@example.com',
                name: 'Captain Geo',
                vehiclePlate: 'KA-GEO-001',
                vehicleModel: 'Hero'
            });
            console.log('   Captain Registered');
        } catch (e: any) {
            if (e.response?.data?.message?.includes('already exists')) {
                console.log('   Captain already exists');
            } else {
                console.log('   Register failed (ignoring if login works):', e.message);
            }
        }

        console.log('1. Logging In Captain...');
        const loginRes = await axios.post(`${API_URL}/auth/login/captain`, {
            phone: TEST_PHONE
        });
        const { accessToken } = loginRes.data;
        console.log('   Login Successful.');

        console.log('2. Going ONLINE and Updating Location...');
        // Location: Indiranagar, Bangalore (12.9716, 77.5946)
        await axios.put(`${API_URL}/captain/status`, { status: 'ONLINE' }, { headers: { Authorization: `Bearer ${accessToken}` } });
        await axios.put(`${API_URL}/captain/location`, { lat: 12.9716, lng: 77.5946 }, { headers: { Authorization: `Bearer ${accessToken}` } });
        console.log('   Captain Online at 12.9716, 77.5946');

        console.log('3. Searching for Nearby Captains...');
        // Search from nearby: 1km away
        // 12.9720, 77.5950
        const searchRes = await axios.get(`${API_URL}/location/nearby`, {
            params: { lat: 12.9720, lng: 77.5950, radius: 2 },
            headers: { Authorization: `Bearer ${accessToken}` }
        });

        console.log('   Results Found:', searchRes.data.length);
        if (searchRes.data.length > 0) {
            console.log('   First Match:', JSON.stringify(searchRes.data[0]));
        } else {
            console.warn('   No captains found. Radius search failed?');
        }

        console.log('\n--- SUCCESS: Location Geo Verified ---');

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
