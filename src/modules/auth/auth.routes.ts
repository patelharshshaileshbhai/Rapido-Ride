import { Router } from 'express';
import { AuthController } from './auth.controller';

const router = Router();

// User
router.post('/register/user', AuthController.registerUser);
router.post('/login/user', AuthController.loginUser);

// Captain
router.post('/register/captain', AuthController.registerCaptain);
router.post('/login/captain', AuthController.loginCaptain);

export default router;
