import { Router } from 'express';
import { googleAuth, getMe } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { authSchema } from '../validators/authValidation.js';

const router = Router();

// POST /api/auth/google - Verify Firebase token and create/get user
router.post('/google', validate(authSchema.googleAuth), authMiddleware, googleAuth);

// GET /api/auth/me - Get current user's profile
router.get('/me', validate(authSchema.getMe), authMiddleware, getMe);

export default router;
