"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.captainService = exports.CaptainService = void 0;
const db_1 = require("../../config/db");
const errors_1 = require("../../utils/errors");
const client_1 = require("@prisma/client");
const location_service_1 = require("../location/location.service");
class CaptainService {
    async getProfile(captainId) {
        const captain = await db_1.prisma.captain.findUnique({
            where: { id: captainId },
            include: {
                vehicle: true,
                wallet: true,
            },
        });
        if (!captain) {
            throw new errors_1.NotFoundError('Captain not found');
        }
        return captain;
    }
    async toggleStatus(captainId, status) {
        const captain = await db_1.prisma.captain.update({
            where: { id: captainId },
            data: { status },
        });
        // Sync with Redis
        if (status === client_1.CaptainStatus.OFFLINE || status === client_1.CaptainStatus.BLOCKED) {
            await location_service_1.locationService.removeCaptain(captainId);
        }
        else if (status === client_1.CaptainStatus.ONLINE && captain.currentLat && captain.currentLng) {
            // If coming online and has last known location, adding it back
            await location_service_1.locationService.updateLocation(captainId, captain.currentLat, captain.currentLng);
        }
        return captain;
    }
    async updateLocation(captainId, lat, lng) {
        const captain = await db_1.prisma.captain.update({
            where: { id: captainId },
            data: {
                currentLat: lat,
                currentLng: lng,
                lastLocationUpdate: new Date(),
            },
        });
        // Update Redis if Online
        if (captain.status === client_1.CaptainStatus.ONLINE || captain.status === client_1.CaptainStatus.ON_TRIP) {
            await location_service_1.locationService.updateLocation(captainId, lat, lng);
        }
        return captain;
    }
}
exports.CaptainService = CaptainService;
exports.captainService = new CaptainService();
