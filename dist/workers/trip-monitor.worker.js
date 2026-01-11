"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tripMonitorWorker = exports.TripMonitorWorker = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const db_1 = require("../config/db");
const client_1 = require("@prisma/client");
const logger_1 = require("../utils/logger");
const socket_1 = require("../socket");
const logger = new logger_1.Logger('TripMonitorWorker');
class TripMonitorWorker {
    start() {
        logger.info('Starting Trip Monitor Worker...');
        // Run every minute
        node_cron_1.default.schedule('* * * * *', async () => {
            await this.checkStaleTrips();
        });
    }
    async checkStaleTrips() {
        try {
            const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
            // Find trips that are REQUESTED and created > 5 mins ago
            const staleTrips = await db_1.prisma.trip.findMany({
                where: {
                    status: client_1.TripStatus.REQUESTED,
                    createdAt: {
                        lt: fiveMinutesAgo
                    }
                }
            });
            if (staleTrips.length === 0)
                return;
            logger.info(`Found ${staleTrips.length} stale trips`);
            for (const trip of staleTrips) {
                await this.timeoutTrip(trip.id, trip.userId);
            }
        }
        catch (error) {
            logger.error('Error checking stale trips', error);
        }
    }
    async timeoutTrip(tripId, userId) {
        try {
            await db_1.prisma.trip.update({
                where: { id: tripId },
                data: { status: 'TIMEOUT' } // Check if TIMEOUT exists in enum, otherwise ensure schema update
            });
            // Notify User
            try {
                socket_1.socketService.emitToUser(userId, 'trip_status', {
                    tripId,
                    status: 'TIMEOUT',
                    message: 'No drivers found within time limit.'
                });
            }
            catch (ioError) {
                logger.warn(`Failed to emit timeout to user ${userId}`, ioError);
            }
            logger.info(`Trip ${tripId} timed out`);
        }
        catch (error) {
            logger.error(`Failed to timeout trip ${tripId}`, error);
        }
    }
}
exports.TripMonitorWorker = TripMonitorWorker;
exports.tripMonitorWorker = new TripMonitorWorker();
