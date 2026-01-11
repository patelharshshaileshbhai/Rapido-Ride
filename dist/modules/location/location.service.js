"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.locationService = exports.LocationService = void 0;
const redis_1 = require("../../config/redis");
const GEO_KEY = 'active_captains';
const logger_1 = require("../../utils/logger");
const logger = new logger_1.Logger('LocationService');
class LocationService {
    async updateLocation(captainId, lat, lng) {
        if (!redis_1.redis.isOpen)
            return; // Fail safe if redis is down
        try {
            logger.debug(`[LocationService] Updating location for ${captainId} at ${lat}, ${lng}`);
            // GeoAdd: adds the specified geospatial items (latitude, longitude, name) to the specified key.
            await redis_1.redis.geoAdd(GEO_KEY, {
                longitude: lng,
                latitude: lat,
                member: captainId
            });
            logger.debug(`[LocationService] Location updated for ${captainId}`);
        }
        catch (err) {
            logger.error('Failed to update location in Redis', err);
        }
    }
    async removeCaptain(captainId) {
        if (!redis_1.redis.isOpen)
            return;
        try {
            await redis_1.redis.zRem(GEO_KEY, captainId);
        }
        catch (err) {
            logger.error('Failed to remove captain from Redis', err);
        }
    }
    async getNearbyCaptains(lat, lng, radiusKm) {
        if (!redis_1.redis.isOpen)
            return [];
        try {
            logger.debug(`[LocationService] Searching nearby at ${lat}, ${lng} radius ${radiusKm}`);
            // node-redis v4: .geoSearch(key, { latitude, longitude }, { radius, unit }) -> returns string[] (members)
            const result = await redis_1.redis.geoSearch(GEO_KEY, { latitude: lat, longitude: lng }, { radius: radiusKm, unit: 'km' });
            logger.debug(`[LocationService] Search result count: ${result.length}`);
            return result;
        }
        catch (err) {
            logger.error('Failed to search nearby captains', err);
            return [];
        }
    }
}
exports.LocationService = LocationService;
exports.locationService = new LocationService();
