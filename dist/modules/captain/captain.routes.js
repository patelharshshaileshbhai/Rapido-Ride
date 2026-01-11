"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const captain_controller_1 = require("./captain.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// Protect all routes and require CAPTAIN role
router.use(auth_middleware_1.authMiddleware);
router.use((0, auth_middleware_1.requireRole)(['CAPTAIN']));
router.get('/profile', captain_controller_1.CaptainController.getProfile);
router.put('/status', captain_controller_1.CaptainController.toggleStatus);
router.put('/location', captain_controller_1.CaptainController.updateLocation);
exports.default = router;
