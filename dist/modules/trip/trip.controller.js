"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TripController = void 0;
const trip_service_1 = require("./trip.service");
const errors_1 = require("../../utils/errors");
class TripController {
    // USER
    static async estimateRide(req, res, next) {
        try {
            const { pickupLat, pickupLng, dropLat, dropLng } = req.body;
            if (!pickupLat || !pickupLng || !dropLat || !dropLng) {
                // Mock behavior if coordinates missing (for purely text-based flow requests if needed, but let's enforce coord for now or mock in frontend)
                // throw new BadRequestError('Coordinates required');
            }
            const estimate = await trip_service_1.tripService.estimateTrip({
                pickupLat: Number(pickupLat), pickupLng: Number(pickupLng),
                dropLat: Number(dropLat), dropLng: Number(dropLng)
            });
            res.status(200).json(estimate);
        }
        catch (error) {
            next(error);
        }
    }
    static async requestRide(req, res, next) {
        try {
            const userId = req.user.userId;
            const { pickupLat, pickupLng, pickupAddress, dropLat, dropLng, dropAddress } = req.body;
            const trip = await trip_service_1.tripService.createTrip(userId, {
                pickupLat, pickupLng, pickupAddress,
                dropLat, dropLng, dropAddress
            });
            res.status(201).json(trip);
        }
        catch (error) {
            next(error);
        }
    }
    static async getTrip(req, res, next) {
        try {
            const { id } = req.params;
            const trip = await trip_service_1.tripService.getTrip(id);
            res.status(200).json(trip);
        }
        catch (error) {
            next(error);
        }
    }
    // CAPTAIN
    static async getNearbyRequests(req, res, next) {
        try {
            const { lat, lng } = req.query; // Captain's current location from app
            if (!lat || !lng)
                throw new errors_1.BadRequestError('lat and lng required');
            const trips = await trip_service_1.tripService.getNearbyRequests(parseFloat(lat), parseFloat(lng), 5 // 5km radius hardcoded for MVP
            );
            res.status(200).json(trips);
        }
        catch (error) {
            next(error);
        }
    }
    static async acceptRide(req, res, next) {
        try {
            const captainId = req.user.userId;
            const { id } = req.params; // Trip ID
            const trip = await trip_service_1.tripService.acceptTrip(id, captainId);
            res.status(200).json(trip);
        }
        catch (error) {
            next(error);
        }
    }
    static async completeRide(req, res, next) {
        try {
            const { id } = req.params;
            const { finalFare } = req.body;
            if (!finalFare)
                throw new errors_1.BadRequestError('finalFare is required');
            const trip = await trip_service_1.tripService.completeTrip(id, finalFare);
            res.status(200).json(trip);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.TripController = TripController;
