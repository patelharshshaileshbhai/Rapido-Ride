"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("./user.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// All routes here require login
router.use(auth_middleware_1.authMiddleware);
router.get('/profile', user_controller_1.UserController.getProfile);
router.put('/profile', user_controller_1.UserController.updateProfile);
router.get('/wallet', user_controller_1.UserController.getWallet);
router.post('/wallet/add-funds', user_controller_1.UserController.addFunds); // Mock endpoint
exports.default = router;
