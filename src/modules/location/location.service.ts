import { redis } from '../../config/redis';
import { CaptainStatus } from '@prisma/client';

const GEO_KEY = 'active_captains';

import { Logger } from '../../utils/logger';
const logger = new Logger('LocationService');

export class LocationService {

    async updateLocation(captainId: string, lat: number, lng: number) {
        if (!redis.isOpen) return; // Fail safe if redis is down
        try {
            logger.debug(`[LocationService] Updating location for ${captainId} at ${lat}, ${lng}`);
            // GeoAdd: adds the specified geospatial items (latitude, longitude, name) to the specified key.
            await redis.geoAdd(GEO_KEY, {
                longitude: lng,
                latitude: lat,
                member: captainId
            });
            logger.debug(`[LocationService] Location updated for ${captainId}`);
        } catch (err) {
            logger.error('Failed to update location in Redis', err);
        }
    }

    async removeCaptain(captainId: string) {
        if (!redis.isOpen) return;
        try {
            await redis.zRem(GEO_KEY, captainId);
        } catch (err) {
            logger.error('Failed to remove captain from Redis', err);
        }
    }

    async getNearbyCaptains(lat: number, lng: number, radiusKm: number) {
        if (!redis.isOpen) return [];
        try {
            logger.debug(`[LocationService] Searching nearby at ${lat}, ${lng} radius ${radiusKm}`);
            // node-redis v4: .geoSearch(key, { latitude, longitude }, { radius, unit }) -> returns string[] (members)
            const result = await redis.geoSearch(
                GEO_KEY,
                { latitude: lat, longitude: lng },
                { radius: radiusKm, unit: 'km' }
            );
            logger.debug(`[LocationService] Search result count: ${result.length}`);
            return result;
        } catch (err) {
            logger.error('Failed to search nearby captains', err);
            return [];
        }
    }
}

export const locationService = new LocationService();
