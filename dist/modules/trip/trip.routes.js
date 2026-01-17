"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const trip_controller_1 = require("./trip.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
// User Routes
router.post('/estimate', (0, auth_middleware_1.requireRole)(['USER']), trip_controller_1.TripController.estimateRide);
router.post('/request', (0, auth_middleware_1.requireRole)(['USER']), trip_controller_1.TripController.requestRide);
router.get('/:id', trip_controller_1.TripController.getTrip);
// Captain Routes
// Note: In real app, /nearby might be protected or ensure requester is a captain via Role
router.get('/nearby/requests', (0, auth_middleware_1.requireRole)(['CAPTAIN']), trip_controller_1.TripController.getNearbyRequests);
router.post('/:id/accept', (0, auth_middleware_1.requireRole)(['CAPTAIN']), trip_controller_1.TripController.acceptRide);
router.put('/:id/complete', (0, auth_middleware_1.requireRole)(['CAPTAIN']), trip_controller_1.TripController.completeRide);
exports.default = router;
