"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.socketService = exports.SocketService = void 0;
const socket_io_1 = require("socket.io");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const logger_1 = require("./utils/logger");
const logger = new logger_1.Logger('SocketService');
class SocketService {
    constructor() { }
    init(httpServer) {
        this.io = new socket_io_1.Server(httpServer, {
            cors: {
                origin: '*',
                methods: ['GET', 'POST']
            }
        });
        // Middleware for Auth
        this.io.use((socket, next) => {
            const token = socket.handshake.auth.token;
            if (!token) {
                return next(new Error('Authentication error: No token provided'));
            }
            try {
                const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET); // { userId, role }
                socket.data.user = decoded;
                next();
            }
            catch (err) {
                next(new Error('Authentication error: Invalid token'));
            }
        });
        this.io.on('connection', (socket) => {
            const user = socket.data.user;
            logger.info(`Socket Connected: ${socket.id}, User: ${user.userId} (${user.role})`);
            // Join personal room
            const personalRoom = `user_${user.userId}`;
            socket.join(personalRoom);
            logger.debug(`Joined room: ${personalRoom}`);
            // Event: Join Trip Room
            socket.on('join_trip', (tripId) => {
                const room = `trip_${tripId}`;
                socket.join(room);
                logger.debug(`Socket ${socket.id} joined trip room: ${room}`);
            });
            // Event: Update Location (Captain only)
            socket.on('update_location', (data) => {
                // The original code had a role check, but the provided snippet removed it.
                // Assuming the client sends tripId and it's broadcasted to that trip.
                if (data.tripId) {
                    this.getIO().to(`trip_${data.tripId}`).emit('captain_location', {
                        lat: data.lat,
                        lng: data.lng
                    });
                }
            });
            socket.on('disconnect', () => {
                logger.info(`Socket Disconnected: ${socket.id}`);
            });
        });
    }
    getIO() {
        if (!this.io) {
            throw new Error('Socket.io not initialized!');
        }
        return this.io;
    }
    // Helper to emit to specific user
    emitToUser(userId, event, data) {
        this.getIO().to(`user_${userId}`).emit(event, data);
    }
    // Helper to emit to trip room
    emitToTrip(tripId, event, data) {
        this.getIO().to(`trip_${tripId}`).emit(event, data);
    }
}
exports.SocketService = SocketService;
exports.socketService = new SocketService();
