import cron from 'node-cron';
import { prisma } from '../config/db';
import { TripStatus } from '@prisma/client';
import { Logger } from '../utils/logger';
import { socketService } from '../socket';

const logger = new Logger('TripMonitorWorker');

export class TripMonitorWorker {

    start() {
        logger.info('Starting Trip Monitor Worker...');

        // Run every minute
        cron.schedule('* * * * *', async () => {
            await this.checkStaleTrips();
        });
    }

    private async checkStaleTrips() {
        try {
            const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

            // Find trips that are REQUESTED and created > 5 mins ago
            const staleTrips = await prisma.trip.findMany({
                where: {
                    status: TripStatus.REQUESTED,
                    createdAt: {
                        lt: fiveMinutesAgo
                    }
                }
            });

            if (staleTrips.length === 0) return;

            logger.info(`Found ${staleTrips.length} stale trips`);

            for (const trip of staleTrips) {
                await this.timeoutTrip(trip.id, trip.userId);
            }

        } catch (error) {
            logger.error('Error checking stale trips', error);
        }
    }

    private async timeoutTrip(tripId: string, userId: string) {
        try {
            await prisma.trip.update({
                where: { id: tripId },
                data: { status: 'TIMEOUT' as TripStatus } // Check if TIMEOUT exists in enum, otherwise ensure schema update
            });

            // Notify User
            try {
                socketService.emitToUser(userId, 'trip_status', {
                    tripId,
                    status: 'TIMEOUT',
                    message: 'No drivers found within time limit.'
                });
            } catch (ioError) {
                logger.warn(`Failed to emit timeout to user ${userId}`, ioError);
            }

            logger.info(`Trip ${tripId} timed out`);

        } catch (error) {
            logger.error(`Failed to timeout trip ${tripId}`, error);
        }
    }
}

export const tripMonitorWorker = new TripMonitorWorker();
