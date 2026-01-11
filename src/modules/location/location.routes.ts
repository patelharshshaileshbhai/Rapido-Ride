import { Router } from 'express';
import { LocationController } from './location.controller';

const router = Router();

// Public endpoint for demo/debugging, or protected by Auth in real app
// For now let's keep it open or just Auth guarded?
// Let's Guard it.
import { authMiddleware } from '../../middlewares/auth.middleware';
router.use(authMiddleware);

router.get('/nearby', LocationController.getNearbyCaptains);

export default router;
