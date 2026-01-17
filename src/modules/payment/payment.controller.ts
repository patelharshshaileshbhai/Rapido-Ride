import { Request, Response, NextFunction } from 'express';
import { paymentService } from './payment.service';

export class PaymentController {

    static async createOrder(req: Request, res: Response, next: NextFunction) {
        try {
            const { tripId, amount } = req.body;
            // Validate ownership/existence logic here if strictly needed, 
            // but service handles DB creation which might fail if trip is invalid.

            const order = await paymentService.createOrder(tripId, amount);
            res.status(200).json(order);
        } catch (error) {
            next(error);
        }
    }

    static async verifyPayment(req: Request, res: Response, next: NextFunction) {
        try {
            const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

            const result = await paymentService.verifyPayment(
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature
            );

            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}
