import { Request, Response, NextFunction } from 'express';
import { locationService } from './location.service';
import { BadRequestError } from '../../utils/errors';

export class LocationController {

    static async getNearbyCaptains(req: Request, res: Response, next: NextFunction) {
        try {
            const { lat, lng, radius } = req.query;

            if (!lat || !lng || !radius) {
                throw new BadRequestError('lat, lng and radius are required');
            }

            const latitude = parseFloat(lat as string);
            const longitude = parseFloat(lng as string);
            const radiusKm = parseFloat(radius as string);

            if (isNaN(latitude) || isNaN(longitude) || isNaN(radiusKm)) {
                throw new BadRequestError('Invalid query parameters');
            }

            const captains = await locationService.getNearbyCaptains(latitude, longitude, radiusKm);
            res.status(200).json(captains);
        } catch (error) {
            next(error);
        }
    }
}
