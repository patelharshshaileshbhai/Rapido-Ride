"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapsService = exports.MapsService = void 0;
const axios_1 = __importDefault(require("axios"));
const logger_1 = require("../../utils/logger");
const logger = new logger_1.Logger('MapsService');
class MapsService {
    constructor() {
        this.apiKey = process.env.GOOGLE_MAPS_API_KEY;
    }
    async getDistanceTime(origin, dest) {
        if (this.apiKey) {
            try {
                const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origin.lat},${origin.lng}&destinations=${dest.lat},${dest.lng}&key=${this.apiKey}`;
                const response = await axios_1.default.get(url);
                const data = response.data;
                if (data.status === 'OK' && data.rows[0].elements[0].status === 'OK') {
                    const result = data.rows[0].elements[0];
                    logger.debug('Fetched distance/time from Google Maps');
                    return {
                        distance: result.distance.value,
                        duration: result.duration.value,
                        source: 'GOOGLE'
                    };
                }
                else {
                    logger.warn('Google Maps API returned non-OK status', data);
                }
            }
            catch (error) {
                logger.error('Google Maps API call failed', error);
            }
        }
        logger.info('Falling back to Haversine calculation');
        return this.calculateHaversine(origin, dest);
    }
    calculateHaversine(origin, dest) {
        const R = 6371e3; // meters
        const φ1 = this.deg2rad(origin.lat);
        const φ2 = this.deg2rad(dest.lat);
        const Δφ = this.deg2rad(dest.lat - origin.lat);
        const Δλ = this.deg2rad(dest.lng - origin.lng);
        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
                Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c; // in meters
        // Assume default speed of 30 km/h = 8.33 m/s for urban areas
        const speed = 8.33;
        const duration = distance / speed;
        return {
            distance: Math.round(distance),
            duration: Math.round(duration),
            source: 'HAVERSINE'
        };
    }
    deg2rad(deg) {
        return deg * (Math.PI / 180);
    }
}
exports.MapsService = MapsService;
exports.mapsService = new MapsService();
