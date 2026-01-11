import { prisma } from '../../config/db';
import { NotFoundError } from '../../utils/errors';

export class UserService {
    async getProfile(userId: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                wallet: true, // Include wallet balance
            },
        });

        if (!user) {
            throw new NotFoundError('User not found');
        }

        return user;
    }

    async updateProfile(userId: string, data: { name?: string; email?: string; profilePicture?: string }) {
        const user = await prisma.user.update({
            where: { id: userId },
            data: {
                ...data,
            },
        });

        return user;
    }

    async getWallet(userId: string) {
        const wallet = await prisma.wallet.findUnique({
            where: { userId },
            include: {
                transactions: {
                    take: 20,
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!wallet) {
            throw new NotFoundError('Wallet not found');
        }

        return wallet;
    }

    // Basic mock for adding funds (in real app, this would be via payment gateway webhook)
    async addFundsMock(userId: string, amount: number) {
        const wallet = await prisma.wallet.findUnique({ where: { userId } });
        if (!wallet) throw new NotFoundError('Wallet not found');

        return await prisma.$transaction(async (tx) => {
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

export const userService = new UserService();
