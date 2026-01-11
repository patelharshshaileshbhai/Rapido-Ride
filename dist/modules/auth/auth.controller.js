"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("./auth.service");
class AuthController {
    // USER
    static async registerUser(req, res, next) {
        try {
            const { phone, email, name } = req.body;
            const result = await auth_service_1.authService.registerUser(phone, email, name);
            res.status(201).json(result);
        }
        catch (error) {
            next(error);
        }
    }
    static async loginUser(req, res, next) {
        try {
            const { phone } = req.body;
            const result = await auth_service_1.authService.loginUser(phone);
            res.status(200).json(result);
        }
        catch (error) {
            next(error);
        }
    }
    // CAPTAIN
    static async registerCaptain(req, res, next) {
        try {
            const { phone, email, name, vehiclePlate, vehicleModel } = req.body;
            const result = await auth_service_1.authService.registerCaptain({ phone, email, name, vehiclePlate, vehicleModel });
            res.status(201).json(result);
        }
        catch (error) {
            next(error);
        }
    }
    static async loginCaptain(req, res, next) {
        try {
            const { phone } = req.body;
            const result = await auth_service_1.authService.loginCaptain(phone);
            res.status(200).json(result);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.AuthController = AuthController;
