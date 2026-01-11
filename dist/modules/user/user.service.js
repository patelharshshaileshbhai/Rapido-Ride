"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = exports.UserService = void 0;
const db_1 = require("../../config/db");
const errors_1 = require("../../utils/errors");
class UserService {
    async getProfile(userId) {
        const user = await db_1.prisma.user.findUnique({
            where: { id: userId },
            include: {
                wallet: true, // Include wallet balance
            },
        });
        if (!user) {
            throw new errors_1.NotFoundError('User not found');
        }
        return user;
    }
    async updateProfile(userId, data) {
        const user = await db_1.prisma.user.update({
            where: { id: userId },
            data: {
                ...data,
            },
        });
        return user;
    }
    async getWallet(userId) {
        const wallet = await db_1.prisma.wallet.findUnique({
            where: { userId },
            include: {
                transactions: {
                    take: 20,
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!wallet) {
            throw new errors_1.NotFoundError('Wallet not found');
        }
        return wallet;
    }
    // Basic mock for adding funds (in real app, this would be via payment gateway webhook)
    async addFundsMock(userId, amount) {
        const wallet = await db_1.prisma.wallet.findUnique({ where: { userId } });
        if (!wallet)
            throw new errors_1.NotFoundError('Wallet not found');
        return await db_1.prisma.$transaction(async (tx) => {
            const updatedWallet = await tx.wallet.update({
                where: { id: wallet.id },
                data: { balance: { increment: amount } },
            });
            await tx.walletTransaction.create({
                data: {
                    walletId: wallet.id,
                    amount: amount,
                    type: 'CREDIT',
                    reason: 'TOPUP_MOCK',
                    referenceId: `MOCK-${Date.now()}`
                }
            });
            return updatedWallet;
        });
    }
}
exports.UserService = UserService;
exports.userService = new UserService();
