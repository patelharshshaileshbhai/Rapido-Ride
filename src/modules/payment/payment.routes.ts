import { Router } from 'express';
import { PaymentController } from './payment.controller';
import { authMiddleware, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

router.post('/create-order', authMiddleware, requireRole(['USER']), PaymentController.createOrder);
router.post('/verify', authMiddleware, requireRole(['USER']), PaymentController.verifyPayment);

export default router;
