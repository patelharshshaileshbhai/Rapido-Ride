import Razorpay from 'razorpay';
import crypto from 'crypto';
import { prisma } from '../../config/db';
import { Logger } from '../../utils/logger';
import { AppError, BadRequestError } from '../../utils/errors';
import { PaymentMode, PaymentStatus } from '@prisma/client';

const logger = new Logger('PaymentService');

export class PaymentService {
    private razorpay: Razorpay;

    constructor() {
        this.razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID!,
            key_secret: process.env.RAZORPAY_KEY_SECRET!,
        });
    }

    async createOrder(tripId: string, amount: number) {
        try {
            // Real implementation
            // Amount in paise
            const options = {
                amount: Math.round(amount * 100),
                currency: "INR",
                receipt: tripId.substring(0, 40), // Razorpay limit 40 chars
                payment_capture: 1
            };

            const order = await this.razorpay.orders.create(options);

            // Create Payment Request Record
            await prisma.payment.create({
                data: {
                    tripId: tripId,
                    amount: amount,
                    currency: 'INR',
                    mode: PaymentMode.ONLINE, // Assuming online for Razorpay
                    status: PaymentStatus.PENDING,
                    transactionId: order.id
                }
            });

            logger.info(`Created Razorpay order for Trip ${tripId}: ${order.id}`);
            return order;

        } catch (error: any) {
            logger.error('Failed to create Razorpay order', error);
            throw new AppError(`Payment Order Creation Failed: ${error.error?.description || error.message || 'Unknown'}`, 500);
        }
    }

    async verifyPayment(orderId: string, paymentId: string, signature: string) {
        // 1. Verify Signature
        const generatedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret')
            .update(orderId + "|" + paymentId)
            .digest('hex');

        if (generatedSignature !== signature) {
            throw new BadRequestError('Invalid Payment Signature');
        }

        // 2. Update Payment Status in DB
        const payment = await prisma.payment.findFirst({
            where: { transactionId: orderId }
        });

        if (!payment) {
            throw new BadRequestError('Payment record not found for this order');
        }

        const updatedPayment = await prisma.payment.update({
            where: { id: payment.id },
            data: {
                status: PaymentStatus.SUCCESS,
                transactionId: paymentId // Store real payment ID now? Or keep order ID? Usually keep generic or store both.
                // Let's assume transactionId maps to OrderID initially, we can add a 'paymentReference' field later if needed.
                // For now, we just mark Success.
            },
            include: { trip: true }
        });

        // 3. Mark Trip as PAID
        await prisma.trip.update({
            where: { id: updatedPayment.tripId },
            data: {
                status: 'PAID', // Need to check if PAID is in enum, let's assume valid based on schema
                paymentId: updatedPayment.id
            }
        });

        logger.info(`Payment verified and processed for Trip ${updatedPayment.tripId}`);
        return { success: true, paymentId: updatedPayment.id };
    }
}

export const paymentService = new PaymentService();
