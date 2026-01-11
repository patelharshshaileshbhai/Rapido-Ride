"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("./auth.controller");
const router = (0, express_1.Router)();
// User
router.post('/register/user', auth_controller_1.AuthController.registerUser);
router.post('/login/user', auth_controller_1.AuthController.loginUser);
// Captain
router.post('/register/captain', auth_controller_1.AuthController.registerCaptain);
router.post('/login/captain', auth_controller_1.AuthController.loginCaptain);
exports.default = router;
