"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../../config/db");
const errors_1 = require("../../utils/errors");
const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';
class AuthService {
    // --- User Auth ---
    async registerUser(phone, email, name) {
        const existingUser = await db_1.prisma.user.findFirst({
            where: { phone },
        });
        if (existingUser) {
            throw new errors_1.BadRequestError('User with this phone already exists');
        }
        const user = await db_1.prisma.user.create({
            data: {
                phone,
                email,
                name,
                wallet: {
                    create: {
                        balance: 0,
                    },
                },
            },
        });
        // Send Welcome SMS
        const { notificationService } = require('../notification/notification.service');
        await notificationService.sendSMS(phone, `Welcome to Rapido Clone, ${name}!`);
        const tokens = this.generateTokens({ userId: user.id, role: 'USER' });
        return { user, ...tokens };
    }
    async loginUser(phone) {
        const user = await db_1.prisma.user.findUnique({ where: { phone } });
        if (!user) {
            throw new errors_1.NotFoundError('User not found');
        }
        const tokens = this.generateTokens({ userId: user.id, role: 'USER' });
        return { user, ...tokens };
    }
    // --- Captain Auth ---
    async registerCaptain(data) {
        const existingCaptain = await db_1.prisma.captain.findUnique({ where: { phone: data.phone } });
        if (existingCaptain)
            throw new errors_1.BadRequestError('Captain already exists');
        const captain = await db_1.prisma.$transaction(async (tx) => {
            const newCaptain = await tx.captain.create({
                data: {
                    phone: data.phone,
                    email: data.email,
                    name: data.name,
                    wallet: { create: { balance: 0 } },
                },
            });
            await tx.vehicle.create({
                data: {
                    captainId: newCaptain.id,
                    plateNumber: data.vehiclePlate,
                    model: data.vehicleModel,
                },
            });
            return newCaptain;
        });
        // Send Welcome SMS
        const { notificationService } = require('../notification/notification.service');
        await notificationService.sendSMS(data.phone, `Welcome Captain ${data.name}! perform your first ride soon.`);
        return this.generateTokens({ userId: captain.id, role: 'CAPTAIN' });
    }
    async loginCaptain(phone) {
        const captain = await db_1.prisma.captain.findUnique({ where: { phone } });
        if (!captain)
            throw new errors_1.NotFoundError('Captain not found');
        return this.generateTokens({ userId: captain.id, role: 'CAPTAIN' });
    }
    // --- Token Utils ---
    generateTokens(payload) {
        const accessToken = jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
        const refreshToken = jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });
        return { accessToken, refreshToken };
    }
    verifyToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, JWT_SECRET);
        }
        catch (err) {
            throw new errors_1.UnauthorizedError('Invalid token');
        }
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();
