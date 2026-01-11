"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CaptainController = void 0;
const captain_service_1 = require("./captain.service");
const client_1 = require("@prisma/client");
const errors_1 = require("../../utils/errors");
class CaptainController {
    static async getProfile(req, res, next) {
        try {
            const captainId = req.user.userId;
            const captain = await captain_service_1.captainService.getProfile(captainId);
            res.status(200).json(captain);
        }
        catch (error) {
            next(error);
        }
    }
    static async toggleStatus(req, res, next) {
        try {
            const captainId = req.user.userId;
            const { status } = req.body;
            if (!Object.values(client_1.CaptainStatus).includes(status)) {
                throw new errors_1.BadRequestError('Invalid status');
            }
            const result = await captain_service_1.captainService.toggleStatus(captainId, status);
            res.status(200).json(result);
        }
        catch (error) {
            next(error);
        }
    }
    static async updateLocation(req, res, next) {
        try {
            const captainId = req.user.userId;
            const { lat, lng } = req.body;
            if (typeof lat !== 'number' || typeof lng !== 'number') {
                throw new errors_1.BadRequestError('Invalid coordinates');
            }
            const result = await captain_service_1.captainService.updateLocation(captainId, lat, lng);
            res.status(200).json(result);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.CaptainController = CaptainController;
