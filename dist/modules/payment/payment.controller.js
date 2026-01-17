"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentController = void 0;
const payment_service_1 = require("./payment.service");
class PaymentController {
    static async createOrder(req, res, next) {
        try {
            const { tripId, amount } = req.body;
            // Validate ownership/existence logic here if strictly needed, 
            // but service handles DB creation which might fail if trip is invalid.
            const order = await payment_service_1.paymentService.createOrder(tripId, amount);
            res.status(200).json(order);
        }
        catch (error) {
            next(error);
        }
    }
    static async verifyPayment(req, res, next) {
        try {
            const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
            const result = await payment_service_1.paymentService.verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature);
            res.status(200).json(result);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.PaymentController = PaymentController;
