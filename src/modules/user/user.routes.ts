import { Router } from 'express';
import { UserController } from './user.controller';
import { authMiddleware, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

// All routes here require login
router.use(authMiddleware);

router.get('/profile', UserController.getProfile);
router.put('/profile', UserController.updateProfile);
router.get('/wallet', UserController.getWallet);
router.post('/wallet/add-funds', UserController.addFunds); // Mock endpoint

export default router;
