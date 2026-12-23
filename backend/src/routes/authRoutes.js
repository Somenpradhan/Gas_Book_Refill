import { Router } from 'express';
import { login, getMe, syncProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.post('/sync-profile', authenticate, syncProfile);
export default router;
