import { Router } from 'express';
import { register, login, getMe, getAllUsers } from '../controllers/authController';
import { registerValidation, loginValidation } from '../utils/validation';
import { validateRequest } from '../middleware/errorHandler';
import { authenticate } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/register', authLimiter, registerValidation, validateRequest, register);
router.get('/users', authenticate, getAllUsers);
router.post('/login', authLimiter, loginValidation, validateRequest, login);
router.get('/me', authenticate, getMe);

export default router;
