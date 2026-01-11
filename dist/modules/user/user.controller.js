"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const user_service_1 = require("./user.service");
class UserController {
    static async getProfile(req, res, next) {
        try {
            const userId = req.user.userId;
            const user = await user_service_1.userService.getProfile(userId);
            res.status(200).json(user);
        }
        catch (error) {
            next(error);
        }
    }
    static async updateProfile(req, res, next) {
        try {
            const userId = req.user.userId;
            const { name, email, profilePicture } = req.body;
            const user = await user_service_1.userService.updateProfile(userId, { name, email, profilePicture });
            res.status(200).json(user);
        }
        catch (error) {
            next(error);
        }
    }
    static async getWallet(req, res, next) {
        try {
            const userId = req.user.userId;
            const wallet = await user_service_1.userService.getWallet(userId);
            res.status(200).json(wallet);
        }
        catch (error) {
            next(error);
        }
    }
    static async addFunds(req, res, next) {
        try {
            const userId = req.user.userId;
            const { amount } = req.body;
            const wallet = await user_service_1.userService.addFundsMock(userId, Number(amount));
            res.status(200).json(wallet);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.UserController = UserController;
