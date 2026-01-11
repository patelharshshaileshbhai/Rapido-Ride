import axios from 'axios';

const API_URL = 'http://localhost:3000';
const TEST_PHONE = '+919870000001';

async function main() {
    try {
        console.log('1. Registering Captain...');
        try {
            await axios.post(`${API_URL}/auth/register/captain`, {
                phone: TEST_PHONE,
                email: 'captain@example.com',
                name: 'Captain Jack',
                vehiclePlate: 'KA-01-AB-1234',
                vehicleModel: 'Honda Splendor'
            });
            console.log('   Captain Registered');
        } catch (e: any) {
            if (e.response?.data?.message?.includes('already exists')) {
                console.log('   Captain already exists, proceeding to login');
            } else {
                throw e;
            }
        }

        console.log('2. Logging In...');
        const loginRes = await axios.post(`${API_URL}/auth/login/captain`, {
            phone: TEST_PHONE
        });
        const { accessToken } = loginRes.data;
        console.log('   Login Successful. Token received.');

        console.log('3. Fetching Profile...');
        const profileRes = await axios.get(`${API_URL}/captain/profile`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        const captain = profileRes.data;
        console.log('   Captain Name:', captain.name);
        console.log('   Vehicle:', captain.vehicle?.plateNumber, captain.vehicle?.model);
        console.log('   Current Status:', captain.status);

        console.log('4. Going ONLINE...');
        const statusRes = await axios.put(`${API_URL}/captain/status`, {
            status: 'ONLINE'
        }, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        console.log('   Status Updated:', statusRes.data.status);

        console.log('5. Updating Location...');
        const locRes = await axios.put(`${API_URL}/captain/location`, {
            lat: 12.9716,
            lng: 77.5946
        }, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        console.log('   Location Updated:', locRes.data.currentLat, locRes.data.currentLng);

        console.log('\n--- SUCCESS: Captain Flow Verified ---');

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
