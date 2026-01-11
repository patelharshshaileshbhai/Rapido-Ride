import { Request, Response, NextFunction } from 'express';
import { userService } from './user.service';

export class UserController {
    static async getProfile(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const user = await userService.getProfile(userId);
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    }

    static async updateProfile(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const { name, email, profilePicture } = req.body;
            const user = await userService.updateProfile(userId, { name, email, profilePicture });
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    }

    static async getWallet(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const wallet = await userService.getWallet(userId);
            res.status(200).json(wallet);
        } catch (error) {
            next(error);
        }
    }

    static async addFunds(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const { amount } = req.body;
            const wallet = await userService.addFundsMock(userId, Number(amount));
            res.status(200).json(wallet);
        } catch (error) {
            next(error);
        }
    }
}
