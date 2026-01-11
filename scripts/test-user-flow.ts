import axios from 'axios';

const API_URL = 'http://localhost:3000';
const TEST_PHONE = '+919876543210';

async function main() {
    try {
        console.log('1. Registering User...');
        try {
            await axios.post(`${API_URL}/auth/register/user`, {
                phone: TEST_PHONE,
                email: 'test@example.com',
                name: 'Test User'
            });
            console.log('   User Registered');
        } catch (e: any) {
            if (e.response?.data?.message?.includes('already exists')) {
                console.log('   User already exists, proceeding to login');
            } else {
                throw e;
            }
        }

        console.log('2. Logging In...');
        const loginRes = await axios.post(`${API_URL}/auth/login/user`, {
            phone: TEST_PHONE
        });
        const { accessToken } = loginRes.data;
        console.log('   Login Successful. Token received.');

        console.log('3. Fetching Profile...');
        const profileRes = await axios.get(`${API_URL}/user/profile`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        console.log('   Profile:', profileRes.data.name, profileRes.data.email);

        console.log('4. Adding Funds (Mock)...');
        const fundRes = await axios.post(`${API_URL}/user/wallet/add-funds`, {
            amount: 500
        }, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        console.log('   Funds Added. New Balance:', fundRes.data.balance);

        console.log('5. Fetching Wallet...');
        const walletRes = await axios.get(`${API_URL}/user/wallet`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        console.log('   Wallet Verified. Balance:', walletRes.data.balance);

        console.log('\n--- SUCCESS: User Flow Verified ---');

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
