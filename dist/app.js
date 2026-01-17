"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const errors_1 = require("./utils/errors");
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const user_routes_1 = __importDefault(require("./modules/user/user.routes"));
const captain_routes_1 = __importDefault(require("./modules/captain/captain.routes"));
const location_routes_1 = __importDefault(require("./modules/location/location.routes"));
const trip_routes_1 = __importDefault(require("./modules/trip/trip.routes"));
const payment_routes_1 = __importDefault(require("./modules/payment/payment.routes"));
const createApp = () => {
    const app = (0, express_1.default)();
    // Middlewares
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    app.use((0, cookie_parser_1.default)());
    app.use((0, morgan_1.default)('dev'));
    // Health Check
    app.get('/health', (req, res) => {
        res.status(200).json({ status: 'ok', service: 'rapido-monolith' });
    });
    // Routes
    app.use('/auth', auth_routes_1.default);
    app.use('/user', user_routes_1.default);
    app.use('/captain', captain_routes_1.default);
    app.use('/location', location_routes_1.default);
    app.use('/trip', trip_routes_1.default);
    app.use('/payment', payment_routes_1.default);
    // Error Handling
    app.use((req, res, next) => {
        throw new errors_1.NotFoundError();
    });
    app.use((err, req, res, next) => {
        if (err instanceof errors_1.AppError) {
            res.status(err.statusCode).json({
                status: err.status,
                message: err.message,
            });
        }
        else {
            console.error(err);
            res.status(500).json({
                status: 'error',
                message: 'Internal Server Error',
            });
        }
    });
    return app;
};
exports.createApp = createApp;
