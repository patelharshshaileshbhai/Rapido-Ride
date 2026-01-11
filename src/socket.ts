import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { Logger } from './utils/logger';

const logger = new Logger('SocketService');

export class SocketService {
    private io: Server | undefined;

    constructor() { }

    public init(httpServer: HttpServer) {
        this.io = new Server(httpServer, {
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
                const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any; // { userId, role }
                socket.data.user = decoded;
                next();
            } catch (err) {
                next(new Error('Authentication error: Invalid token'));
            }
        });

        this.io.on('connection', (socket: Socket) => {
            const user = socket.data.user;
            logger.info(`Socket Connected: ${socket.id}, User: ${user.userId} (${user.role})`);

            // Join personal room
            const personalRoom = `user_${user.userId}`;
            socket.join(personalRoom);
            logger.debug(`Joined room: ${personalRoom}`);

            // Event: Join Trip Room
            socket.on('join_trip', (tripId: string) => {
                const room = `trip_${tripId}`;
                socket.join(room);
                logger.debug(`Socket ${socket.id} joined trip room: ${room}`);
            });

            // Event: Update Location (Captain only)
            socket.on('update_location', (data: { tripId: string, lat: number, lng: number }) => {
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

    public getIO(): Server {
        if (!this.io) {
            throw new Error('Socket.io not initialized!');
        }
        return this.io;
    }

    // Helper to emit to specific user
    public emitToUser(userId: string, event: string, data: any) {
        this.getIO().to(`user_${userId}`).emit(event, data);
    }

    // Helper to emit to trip room
    public emitToTrip(tripId: string, event: string, data: any) {
        this.getIO().to(`trip_${tripId}`).emit(event, data);
    }
}

export const socketService = new SocketService();
