import axios from 'axios';
import crypto from 'crypto';
import { prisma } from '../src/config/db';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = 'http://localhost:3000';
const USER_PHONE = '+919876543210';
const RAZORPAY_SECRET = process.env.RAZORPAY_KEY_SECRET;

if (!RAZORPAY_SECRET) {
    console.error('ERROR: RAZORPAY_KEY_SECRET is not defined in .env');
    process.exit(1);
}

async function main() {
    console.log('--- Starting Payment Verification ---');

    try {
        // 1. Register/Login User
        console.log('1. User Login...');
        let userToken;
        try {
            await axios.post(`${API_URL}/auth/register/user`, {
                phone: USER_PHONE,
                email: 'pay.user@test.com',
                name: 'Pay User'
            });
        } catch (e) { } // Ignore if exists

        const userRes = await axios.post(`${API_URL}/auth/login/user`, { phone: USER_PHONE });
        userToken = userRes.data.accessToken;

        // 2. Request Trip
        console.log('2. Requesting Trip...');
        const tripRes = await axios.post(`${API_URL}/trip/request`, {
            pickupLat: 12.9, pickupLng: 77.6,
            dropLat: 12.95, dropLng: 77.65,
            pickupAddress: 'Forum Mall', dropAddress: 'Indiranagar'
        }, { headers: { Authorization: `Bearer ${userToken}` } });
        const tripId = tripRes.data.id;
        console.log('   Trip ID:', tripId);

        // 3. Create Razorpay Order
        console.log('3. Creating Order...');
        const amount = 150.50;
        const orderRes = await axios.post(`${API_URL}/payment/create-order`, {
            tripId,
            amount
        }, { headers: { Authorization: `Bearer ${userToken}` } });

        const orderId = orderRes.data.id; // Mock Razorpay Order ID from service
        console.log('   Order ID:', orderId);

        // 4. Verify Payment (Simulate success)
        console.log('4. Verifying Payment...');
        const paymentId = 'pay_' + Math.floor(Math.random() * 100000);

        // Generate valid signature
        const signature = crypto
            .createHmac('sha256', RAZORPAY_SECRET as string)
            .update(orderId + "|" + paymentId)
            .digest('hex');

        const verifyRes = await axios.post(`${API_URL}/payment/verify`, {
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
            razorpay_signature: signature
        }, { headers: { Authorization: `Bearer ${userToken}` } });

        console.log('   Verify Response:', verifyRes.data);

        if (verifyRes.data.success) {
            console.log('FINAL_RESULT: SUCCESS');
        } else {
            console.log('FINAL_RESULT: FAILED');
        }

    } catch (error: any) {
        console.error('FINAL_RESULT: ERROR', error.message);
        if (error.response) console.error('Response:', JSON.stringify(error.response.data));
    } finally {
        await prisma.$disconnect();
    }
}

main();
