import { Request, Response, NextFunction } from 'express';
import { captainService } from './captain.service';
import { CaptainStatus } from '@prisma/client';
import { BadRequestError } from '../../utils/errors';

export class CaptainController {
    static async getProfile(req: Request, res: Response, next: NextFunction) {
        try {
            const captainId = req.user!.userId;
            const captain = await captainService.getProfile(captainId);
            res.status(200).json(captain);
        } catch (error) {
            next(error);
        }
    }

    static async toggleStatus(req: Request, res: Response, next: NextFunction) {
        try {
            const captainId = req.user!.userId;
            const { status } = req.body;

            if (!Object.values(CaptainStatus).includes(status)) {
                throw new BadRequestError('Invalid status');
            }

            const result = await captainService.toggleStatus(captainId, status);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    static async updateLocation(req: Request, res: Response, next: NextFunction) {
        try {
            const captainId = req.user!.userId;
            const { lat, lng } = req.body;

            if (typeof lat !== 'number' || typeof lng !== 'number') {
                throw new BadRequestError('Invalid coordinates');
            }

            const result = await captainService.updateLocation(captainId, lat, lng);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}
