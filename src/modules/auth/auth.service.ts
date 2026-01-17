import jwt from 'jsonwebtoken';
import { prisma } from '../../config/db';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../../utils/errors';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

export class AuthService {
    // --- User Auth ---
    async registerUser(phone: string, email: string | undefined, name: string) {
        const existingUser = await prisma.user.findFirst({
            where: { phone },
        });

        if (existingUser) {
            throw new BadRequestError('User with this phone already exists');
        }

        const user = await prisma.user.create({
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

    async loginUser(phone: string) {
        const user = await prisma.user.findUnique({ where: { phone } });
        if (!user) {
            throw new NotFoundError('User not found');
        }
        const tokens = this.generateTokens({ userId: user.id, role: 'USER' });
        return { user, ...tokens };
    }

    // --- Captain Auth ---
    async registerCaptain(data: { phone: string; email?: string; name: string; vehiclePlate: string; vehicleModel: string }) {
        const existingCaptain = await prisma.captain.findUnique({ where: { phone: data.phone } });
        if (existingCaptain) throw new BadRequestError('Captain already exists');

        const captain = await prisma.$transaction(async (tx) => {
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

    async loginCaptain(phone: string) {
        const captain = await prisma.captain.findUnique({ where: { phone } });
        if (!captain) throw new NotFoundError('Captain not found');
        return this.generateTokens({ userId: captain.id, role: 'CAPTAIN' });
    }

    // --- Token Utils ---
    private generateTokens(payload: { userId: string; role: string }) {
        const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
        const refreshToken = jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });
        return { accessToken, refreshToken };
    }

    verifyToken(token: string) {
        try {
            return jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
        } catch (err) {
            throw new UnauthorizedError('Invalid token');
        }
    }
}

export const authService = new AuthService();
