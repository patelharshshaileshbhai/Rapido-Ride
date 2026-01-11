"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.allocationWorker = exports.AllocationWorker = void 0;
const rabbitmq_1 = require("../config/rabbitmq");
const location_service_1 = require("../modules/location/location.service");
const socket_1 = require("../socket");
const logger_1 = require("../utils/logger");
const logger = new logger_1.Logger('AllocationWorker');
class AllocationWorker {
    async start() {
        logger.info('Starting Allocation Worker...');
        await rabbitmq_1.rabbitMQ.consume('trip_allocation', async (msg, originalMsg) => {
            if (!msg)
                return;
            try {
                // msg is already parsed content
                await this.processTrip(msg);
                rabbitmq_1.rabbitMQ.ack(originalMsg);
            }
            catch (err) {
                logger.error('Error processing allocation', err);
                rabbitmq_1.rabbitMQ.ack(originalMsg);
            }
        });
    }
    async processTrip(trip) {
        logger.info(`Processing allocation for Trip ${trip.id}`);
        // 1. Find Nearby Captains
        // Radius: 5km
        const captains = await location_service_1.locationService.getNearbyCaptains(trip.pickupLat, trip.pickupLng, 5);
        if (captains.length === 0) {
            logger.info(`No captains found for Trip ${trip.id}`);
            // Should probably update trip status to 'NO_DRIVERS' or retry later
            return;
        }
        logger.info(`Found ${captains.length} captains for Trip ${trip.id}`);
        // 2. Filter eligible captains (already done by location service mostly, but can check status again/vehicle type)
        // For MVP, assume check is good.
        // 3. Send Socket Offer
        for (const captain of captains) {
            try {
                // captain might be string (ID) or object { member: ID, ... }
                // With redis v4 geoSearch (raw), it returns strings (members)
                const captainId = (typeof captain === 'string') ? captain : captain.member;
                // Check if socketService has IO instance
                try {
                    socket_1.socketService.getIO(); // Will throw if not initialized
                    socket_1.socketService.emitToUser(captainId, 'ride_offer', {
                        tripId: trip.id,
                        pickupLat: trip.pickupLat,
                        pickupLng: trip.pickupLng,
                        pickupAddress: trip.pickupAddress,
                        dropLat: trip.dropLat,
                        dropLng: trip.dropLng,
                        dropAddress: trip.dropAddress,
                        fare: trip.estimatedFare,
                        distance: trip.distance
                    });
                }
                catch (ioErr) {
                    logger.warn(`Socket not initialized or failing to emit to ${captainId}`, ioErr);
                }
            }
            catch (emitErr) {
                logger.error(`Failed to emit offer to captain ${captain}`, emitErr);
            }
        }
        logger.info(`Sent offers to ${captains.length} captains`);
    }
}
exports.AllocationWorker = AllocationWorker;
exports.allocationWorker = new AllocationWorker();
