import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';

export class AuthController {

    // USER
    static async registerUser(req: Request, res: Response, next: NextFunction) {
        try {
            const { phone, email, name } = req.body;
            const result = await authService.registerUser(phone, email, name);
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    }

    static async loginUser(req: Request, res: Response, next: NextFunction) {
        try {
            const { phone } = req.body;
            const result = await authService.loginUser(phone);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // CAPTAIN
    static async registerCaptain(req: Request, res: Response, next: NextFunction) {
        try {
            const { phone, email, name, vehiclePlate, vehicleModel } = req.body;
            const result = await authService.registerCaptain({ phone, email, name, vehiclePlate, vehicleModel });
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    }

    static async loginCaptain(req: Request, res: Response, next: NextFunction) {
        try {
            const { phone } = req.body;
            const result = await authService.loginCaptain(phone);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}
