import { prisma } from '../../config/db';
import { NotFoundError, BadRequestError } from '../../utils/errors';
import { TripStatus, CaptainStatus } from '@prisma/client';
import { captainService } from '../captain/captain.service';

export class TripService {

    async estimateTrip(data: { pickupLat: number; pickupLng: number; dropLat: number; dropLng: number }) {
        const { pickupLat, pickupLng, dropLat, dropLng } = data;

        // Mock Maps Service (Since real one is not implemented/imported)
        const mapsService = {
            getDistanceDuration: async (pLat: number, pLng: number, dLat: number, dLng: number) => {
                // Simple Haversine Distance
                const R = 6371;
                const dLatRad = (dLat - pLat) * (Math.PI / 180);
                const dLonRad = (dLng - pLng) * (Math.PI / 180);
                const a =
                    Math.sin(dLatRad / 2) * Math.sin(dLatRad / 2) +
                    Math.cos(pLat * (Math.PI / 180)) * Math.cos(dLat * (Math.PI / 180)) *
                    Math.sin(dLonRad / 2) * Math.sin(dLonRad / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                const distanceKm = R * c;

                // Assume avg speed 20km/h
                const durationMins = (distanceKm / 20) * 60;

                return { distanceKm, durationMins };
            }
        };

        // Get Distance & Duration
        const { distanceKm, durationMins } = await mapsService.getDistanceDuration(
            pickupLat, pickupLng,
            dropLat, dropLng
        );

        // Calculate Fares for different vehicles
        const bikeFare = this.calculateFare(distanceKm, durationMins, 'BIKE');
        const autoFare = this.calculateFare(distanceKm, durationMins, 'AUTO');

        return {
            distanceKm,
            durationMins,
            fares: {
                bike: bikeFare,
                auto: autoFare
            }
        };
    }

    async createTrip(userId: string, data: {
        pickupLat: number; pickupLng: number; pickupAddress?: string;
        dropLat: number; dropLng: number; dropAddress?: string;
    }) {
        const { mapsService } = require('../maps/maps.service');

        // Calculate real distance/time
        const routeMetrics = await mapsService.getDistanceTime(
            { lat: data.pickupLat, lng: data.pickupLng },
            { lat: data.dropLat, lng: data.dropLng }
        );

        // Calculate Fare (Simple MVP Model)
        // Base: 20, Per Km: 10, Per Minute: 1
        const perKmRate = 10;
        const perMinRate = 1;
        const baseFare = 20;

        const distKm = routeMetrics.distance / 1000;
        const timeMin = routeMetrics.duration / 60;

        const estimatedFare = Math.ceil(baseFare + (distKm * perKmRate) + (timeMin * perMinRate));

        const trip = await prisma.trip.create({
            data: {
                userId,
                status: TripStatus.REQUESTED,
                pickupLat: data.pickupLat,
                pickupLng: data.pickupLng,
                pickupAddress: data.pickupAddress,
                dropLat: data.dropLat,
                dropLng: data.dropLng,
                dropAddress: data.dropAddress,
                distance: routeMetrics.distance,
                estimatedTime: routeMetrics.duration,
                estimatedFare
            }
        });

        // Publish Event for Allocation Worker
        const { rabbitMQ } = require('../../config/rabbitmq');
        const { Logger } = require('../../utils/logger');
        const logger = new Logger('TripService');

        logger.info(`[TripService] Sending to queue trip_allocation ${trip.id}`);
        try {
            await rabbitMQ.sendToQueue('trip_allocation', trip);
            logger.info('[TripService] Sent to queue successfully');
        } catch (err) {
            logger.error('[TripService] Send to queue failed', err);
        }

        return trip;
    }

    async getTrip(tripId: string) {
        const trip = await prisma.trip.findUnique({
            where: { id: tripId },
            include: { user: true, captain: { include: { vehicle: true } } }
        });
        if (!trip) throw new NotFoundError('Trip not found');
        return trip;
    }

    // MVP Matching: Find REQUESTED trips near a location (Captain's location)
    // In real world, we do reverse: Find Captains near Trip. 
    // But for "Captain looking for rides" model (like Uber Driver app list), this works.
    async getNearbyRequests(lat: number, lng: number, radiusKm: number) {
        // Postgres raw query for distance or just simple bounding box / all requested
        // For MVP: Fetch all REQUESTED and filter by Haversine in memory (if list is small)
        // OR use Prisma raw query with PostGIS (iff created).
        // Let's stick to: Fetch recently requested trips and filter.

        const activeTrips = await prisma.trip.findMany({
            where: { status: TripStatus.REQUESTED },
            take: 50,
            orderBy: { createdAt: 'desc' }
        });

        // Simple Haversine filter (implemented locally to avoid 50 API calls)
        return activeTrips.filter(trip => {
            // Re-implement simple haversine here or use helper from MapsService if made static/public
            // For MVP, just simple Euclidean or re-add private helper for this specific "search" use case
            // to avoid burning API keys on "search".
            const R = 6371;
            const dLat = (trip.pickupLat - lat) * (Math.PI / 180);
            const dLon = (trip.pickupLng - lng) * (Math.PI / 180);
            const a =
                Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat * (Math.PI / 180)) * Math.cos(trip.pickupLat * (Math.PI / 180)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const dist = R * c;

            return dist <= radiusKm;
        });
    }

    // Helper: Calculate Fare
    calculateFare(distanceKm: number, durationMins: number, vehicleType: 'BIKE' | 'AUTO'): number {
        const rates = {
            BIKE: { base: 20, perKm: 10, perMin: 1 },
            AUTO: { base: 30, perKm: 15, perMin: 2 }
        };
        const rate = rates[vehicleType] || rates.BIKE;
        return Math.ceil(rate.base + (distanceKm * rate.perKm) + (durationMins * rate.perMin));
    }

    async acceptTrip(tripId: string, captainId: string) {
        // 1. Check Trip Status
        const trip = await prisma.trip.findUnique({ where: { id: tripId } });
        if (!trip) throw new NotFoundError('Trip not found');
        if (trip.status !== TripStatus.REQUESTED) throw new BadRequestError('Trip no longer available');

        // 2. Check Captain Status
        const captain = await captainService.getProfile(captainId);
        if (captain.status !== CaptainStatus.ONLINE) throw new BadRequestError('Captain must be ONLINE to accept rides');

        // 3. Update Transactionally
        const updatedTrip = await prisma.$transaction(async (tx) => {
            const updated = await tx.trip.update({
                where: { id: tripId },
                data: {
                    status: TripStatus.ACCEPTED,
                    captainId: captainId
                },
                include: { user: true, captain: true }
            });

            await tx.captain.update({
                where: { id: captainId },
                data: { status: CaptainStatus.ON_TRIP }
            });

            return updated;
        });

        // Emit Socket Event
        // Notify User: "Your ride has been accepted!"
        // Also can emit to a specific trip room if they joined
        const { socketService } = require('../../socket'); // Lazy import to avoid cycle if any
        // We can use updatedTrip.userId directly as it's included in the transaction result
        socketService.emitToUser(updatedTrip.userId, 'trip_update', {
            tripId: tripId,
            status: TripStatus.ACCEPTED,
            captainId: captainId
        });

        return updatedTrip;
    }

    async completeTrip(tripId: string, finalFare: number) {
        const trip = await prisma.trip.findUnique({
            where: { id: tripId },
            include: { user: true, captain: true }
        });
        if (!trip) throw new NotFoundError('Trip not found');
        if (trip.status !== TripStatus.ACCEPTED && trip.status !== TripStatus.STARTED) {
            // For MVP allow completing from ACCEPTED if we skip STARTED
        }

        const updatedTrip = await prisma.$transaction(async (tx) => {
            const updated = await tx.trip.update({
                where: { id: tripId },
                data: {
                    status: TripStatus.COMPLETED,
                    endTime: new Date(),
                    actualFare: finalFare
                },
                include: { user: true }
            });

            await tx.captain.update({
                where: { id: trip.captainId! },
                data: { status: CaptainStatus.ONLINE }
            });

            return updated;
        });

        // Send Receipt Email
        if (updatedTrip.user.email) {
            const { notificationService } = require('../notification/notification.service');
            await notificationService.sendEmail(
                updatedTrip.user.email,
                'Your Trip Receipt',
                `Your trip has been completed. Total Fare: ${finalFare}`
            );
        }

        // Emit Socket Update
        const { socketService } = require('../../socket');
        socketService.emitToUser(updatedTrip.userId, 'trip_update', {
            tripId: tripId,
            status: TripStatus.COMPLETED,
            fare: finalFare
        });

        return updatedTrip;
    }



}

export const tripService = new TripService();
