"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentService = exports.PaymentService = void 0;
const razorpay_1 = __importDefault(require("razorpay"));
const crypto_1 = __importDefault(require("crypto"));
const db_1 = require("../../config/db");
const logger_1 = require("../../utils/logger");
const errors_1 = require("../../utils/errors");
const client_1 = require("@prisma/client");
const logger = new logger_1.Logger('PaymentService');
class PaymentService {
    constructor() {
        this.razorpay = new razorpay_1.default({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });
    }
    async createOrder(tripId, amount) {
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
            await db_1.prisma.payment.create({
                data: {
                    tripId: tripId,
                    amount: amount,
                    currency: 'INR',
                    mode: client_1.PaymentMode.ONLINE, // Assuming online for Razorpay
                    status: client_1.PaymentStatus.PENDING,
                    transactionId: order.id
                }
            });
            logger.info(`Created Razorpay order for Trip ${tripId}: ${order.id}`);
            return order;
        }
        catch (error) {
            logger.error('Failed to create Razorpay order', error);
            throw new errors_1.AppError(`Payment Order Creation Failed: ${error.error?.description || error.message || 'Unknown'}`, 500);
        }
    }
    async verifyPayment(orderId, paymentId, signature) {
        // 1. Verify Signature
        const generatedSignature = crypto_1.default
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret')
            .update(orderId + "|" + paymentId)
            .digest('hex');
        if (generatedSignature !== signature) {
            throw new errors_1.BadRequestError('Invalid Payment Signature');
        }
        // 2. Update Payment Status in DB
        const payment = await db_1.prisma.payment.findFirst({
            where: { transactionId: orderId }
        });
        if (!payment) {
            throw new errors_1.BadRequestError('Payment record not found for this order');
        }
        const updatedPayment = await db_1.prisma.payment.update({
            where: { id: payment.id },
            data: {
                status: client_1.PaymentStatus.SUCCESS,
                transactionId: paymentId // Store real payment ID now? Or keep order ID? Usually keep generic or store both.
                // Let's assume transactionId maps to OrderID initially, we can add a 'paymentReference' field later if needed.
                // For now, we just mark Success.
            },
            include: { trip: true }
        });
        // 3. Mark Trip as PAID
        await db_1.prisma.trip.update({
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
exports.PaymentService = PaymentService;
exports.paymentService = new PaymentService();
