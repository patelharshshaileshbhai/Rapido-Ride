import { Router } from 'express';
import { TripController } from './trip.controller';
import { authMiddleware, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

// User Routes
router.post('/estimate', requireRole(['USER']), TripController.estimateRide);
router.post('/request', requireRole(['USER']), TripController.requestRide);
router.get('/:id', TripController.getTrip);

// Captain Routes
// Note: In real app, /nearby might be protected or ensure requester is a captain via Role
router.get('/nearby/requests', requireRole(['CAPTAIN']), TripController.getNearbyRequests);
router.post('/:id/accept', requireRole(['CAPTAIN']), TripController.acceptRide);
router.put('/:id/complete', requireRole(['CAPTAIN']), TripController.completeRide);

export default router;
