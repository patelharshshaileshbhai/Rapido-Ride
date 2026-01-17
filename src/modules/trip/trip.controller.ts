import { Request, Response, NextFunction } from 'express';
import { tripService } from './trip.service';
import { BadRequestError } from '../../utils/errors';

export class TripController {

    // USER
    static async estimateRide(req: Request, res: Response, next: NextFunction) {
        try {
            const { pickupLat, pickupLng, dropLat, dropLng } = req.body;
            if (!pickupLat || !pickupLng || !dropLat || !dropLng) {
                // Mock behavior if coordinates missing (for purely text-based flow requests if needed, but let's enforce coord for now or mock in frontend)
                // throw new BadRequestError('Coordinates required');
            }

            const estimate = await tripService.estimateTrip({
                pickupLat: Number(pickupLat), pickupLng: Number(pickupLng),
                dropLat: Number(dropLat), dropLng: Number(dropLng)
            });
            res.status(200).json(estimate);
        } catch (error) {
            next(error);
        }
    }

    static async requestRide(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const { pickupLat, pickupLng, pickupAddress, dropLat, dropLng, dropAddress } = req.body;

            const trip = await tripService.createTrip(userId, {
                pickupLat, pickupLng, pickupAddress,
                dropLat, dropLng, dropAddress
            });

            res.status(201).json(trip);
        } catch (error) {
            next(error);
        }
    }

    static async getTrip(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const trip = await tripService.getTrip(id);
            res.status(200).json(trip);
        } catch (error) {
            next(error);
        }
    }

    // CAPTAIN
    static async getNearbyRequests(req: Request, res: Response, next: NextFunction) {
        try {
            const { lat, lng } = req.query; // Captain's current location from app
            if (!lat || !lng) throw new BadRequestError('lat and lng required');

            const trips = await tripService.getNearbyRequests(
                parseFloat(lat as string),
                parseFloat(lng as string),
                5 // 5km radius hardcoded for MVP
            );
            res.status(200).json(trips);
        } catch (error) {
            next(error);
        }
    }

    static async acceptRide(req: Request, res: Response, next: NextFunction) {
        try {
            const captainId = req.user!.userId;
            const { id } = req.params; // Trip ID

            const trip = await tripService.acceptTrip(id, captainId);
            res.status(200).json(trip);
        } catch (error) {
            next(error);
        }
    }

    static async completeRide(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const { finalFare } = req.body;
            if (!finalFare) throw new BadRequestError('finalFare is required');

            const trip = await tripService.completeTrip(id, finalFare);
            res.status(200).json(trip);
        } catch (error) {
            next(error);
        }
    }
}
