import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { NotFoundError, AppError } from './utils/errors';
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/user/user.routes';
import captainRoutes from './modules/captain/captain.routes';
import locationRoutes from './modules/location/location.routes';
import tripRoutes from './modules/trip/trip.routes';
import paymentRoutes from './modules/payment/payment.routes';

export const createApp = () => {
    const app = express();

    // Middlewares
    app.use(helmet());
    app.use(cors());
    app.use(express.json());
    app.use(cookieParser());
    app.use(morgan('dev'));

    // Health Check
    app.get('/health', (req, res) => {
        res.status(200).json({ status: 'ok', service: 'rapido-monolith' });
    });

    // Routes
    app.use('/auth', authRoutes);
    app.use('/user', userRoutes);
    app.use('/captain', captainRoutes);
    app.use('/location', locationRoutes);
    app.use('/trip', tripRoutes);
    app.use('/payment', paymentRoutes);

    // Error Handling
    app.use((req, res, next) => {
        throw new NotFoundError();
    });

    app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
        if (err instanceof AppError) {
            res.status(err.statusCode).json({
                status: err.status,
                message: err.message,
            });
        } else {
            console.error(err);
            res.status(500).json({
                status: 'error',
                message: 'Internal Server Error',
            });
        }
    });

    return app;
};
