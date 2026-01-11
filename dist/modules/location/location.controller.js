"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocationController = void 0;
const location_service_1 = require("./location.service");
const errors_1 = require("../../utils/errors");
class LocationController {
    static async getNearbyCaptains(req, res, next) {
        try {
            const { lat, lng, radius } = req.query;
            if (!lat || !lng || !radius) {
                throw new errors_1.BadRequestError('lat, lng and radius are required');
            }
            const latitude = parseFloat(lat);
            const longitude = parseFloat(lng);
            const radiusKm = parseFloat(radius);
            if (isNaN(latitude) || isNaN(longitude) || isNaN(radiusKm)) {
                throw new errors_1.BadRequestError('Invalid query parameters');
            }
            const captains = await location_service_1.locationService.getNearbyCaptains(latitude, longitude, radiusKm);
            res.status(200).json(captains);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.LocationController = LocationController;
