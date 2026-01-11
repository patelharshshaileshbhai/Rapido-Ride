import { prisma } from '../../config/db';
import { NotFoundError } from '../../utils/errors';
import { CaptainStatus } from '@prisma/client';

import { locationService } from '../location/location.service';

export class CaptainService {
    async getProfile(captainId: string) {
        const captain = await prisma.captain.findUnique({
            where: { id: captainId },
            include: {
                vehicle: true,
                wallet: true,
            },
        });

        if (!captain) {
            throw new NotFoundError('Captain not found');
        }

        return captain;
    }

    async toggleStatus(captainId: string, status: CaptainStatus) {
        const captain = await prisma.captain.update({
            where: { id: captainId },
            data: { status },
        });

        // Sync with Redis
        if (status === CaptainStatus.OFFLINE || status === CaptainStatus.BLOCKED) {
            await locationService.removeCaptain(captainId);
        } else if (status === CaptainStatus.ONLINE && captain.currentLat && captain.currentLng) {
            // If coming online and has last known location, adding it back
            await locationService.updateLocation(captainId, captain.currentLat, captain.currentLng);
        }

        return captain;
    }

    async updateLocation(captainId: string, lat: number, lng: number) {
        const captain = await prisma.captain.update({
            where: { id: captainId },
            data: {
                currentLat: lat,
                currentLng: lng,
                lastLocationUpdate: new Date(),
            },
        });

        // Update Redis if Online
        if (captain.status === CaptainStatus.ONLINE || captain.status === CaptainStatus.ON_TRIP) {
            await locationService.updateLocation(captainId, lat, lng);
        }

        return captain;
    }
}

export const captainService = new CaptainService();
