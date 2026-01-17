"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const payment_controller_1 = require("./payment.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.post('/create-order', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)(['USER']), payment_controller_1.PaymentController.createOrder);
router.post('/verify', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)(['USER']), payment_controller_1.PaymentController.verifyPayment);
exports.default = router;
