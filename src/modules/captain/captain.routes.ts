import { Router } from 'express';
import { CaptainController } from './captain.controller';
import { authMiddleware, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

// Protect all routes and require CAPTAIN role
router.use(authMiddleware);
router.use(requireRole(['CAPTAIN']));

router.get('/profile', CaptainController.getProfile);
router.put('/status', CaptainController.toggleStatus);
router.put('/location', CaptainController.updateLocation);

export default router;
