"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const location_controller_1 = require("./location.controller");
const router = (0, express_1.Router)();
// Public endpoint for demo/debugging, or protected by Auth in real app
// For now let's keep it open or just Auth guarded?
// Let's Guard it.
const auth_middleware_1 = require("../../middlewares/auth.middleware");
router.use(auth_middleware_1.authMiddleware);
router.get('/nearby', location_controller_1.LocationController.getNearbyCaptains);
exports.default = router;
